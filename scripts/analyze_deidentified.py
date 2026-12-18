#!/usr/bin/env python3
"""
澎湖崇慧青少年志工隊－去個資分析與簡報資料產生腳本

設計原則：
1. 本腳本僅讀取匯出試算表中的《簡報資料來源》與《下拉選單設定》兩個去個資工作表。
2. 程式層級完全不讀取《總名冊》之姓名、電話、LINE ID、出生年月日、緊急聯絡人、推薦人與引保師欄位。
3. 產出之 public/data.json 與 Apps Script Code.gs 的回傳結構 100% 相容，讓簡報可無縫切換「離線快照」與「即時輪詢」。

使用方式：
  python3 scripts/analyze_deidentified.py --input /path/to/exported.xlsx --output public/data.json
"""

import argparse
import datetime
import json
import sys
import zipfile
import xml.etree.ElementTree as ET

NS = {
    "main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "pkg": "http://schemas.openxmlformats.org/package/2006/relationships",
}

DEFAULT_TEMPLES = ["崇慧佛院", "光明壇", "宏道壇", "宏禮壇", "宏義壇", "宏德壇", "宏智壇"]
FUNCTIONAL_GROUPS = ["道務組", "成全組", "行政總務組", "影音紀錄組"]
CLASSES_ORDER = [
    "小小天使班", "小天使班", "青少年班",
    "新民", "至善", "培德", "行德", "崇德",
    "講培", "考核", "講師班", "尚未參班",
]
TITLES_ORDER = ["道親", "辦事人員", "講員", "副壇主", "壇主", "講師"]
CADRE_TIERS = ["核心策劃", "儲備核心", "執行支援", "學員（青少年界）"]


def map_identity_to_sector(identity: str) -> str:
    if identity == "社會青年":
        return "社會界"
    if identity in ("大專(學)生", "高中生"):
        return "學界"
    if identity in ("國中", "國小"):
        return "青少年界"
    return "其他"


def load_sheet_rows(xlsx_path: str, sheet_names: set[str]) -> dict[str, dict[int, dict[str, str]]]:
    result = {}
    with zipfile.ZipFile(xlsx_path) as z:
        shared_strings = []
        if "xl/sharedStrings.xml" in z.namelist():
            root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            for si in root.findall("main:si", NS):
                shared_strings.append("".join(t.text or "" for t in si.findall(".//main:t", NS)))

        rels = {}
        rels_root = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
        for rel in rels_root.findall("pkg:Relationship", NS):
            rels[rel.attrib["Id"]] = rel.attrib["Target"]

        wb_root = ET.fromstring(z.read("xl/workbook.xml"))
        for sh in wb_root.findall(".//main:sheet", NS):
            name = sh.attrib["name"]
            if name not in sheet_names:
                continue
            rid = sh.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
            target = rels[rid]
            if not target.startswith("xl/"):
                target = "xl/" + target.lstrip("/")
            sroot = ET.fromstring(z.read(target))
            rows = {}
            for row in sroot.findall(".//main:sheetData/main:row", NS):
                rnum = int(row.attrib["r"])
                cells = {}
                for c in row.findall("main:c", NS):
                    cref = c.attrib["r"]
                    col = "".join(ch for ch in cref if ch.isalpha())
                    ctype = c.attrib.get("t")
                    v_el = c.find("main:v", NS)
                    val = ""
                    if ctype == "s" and v_el is not None and v_el.text is not None:
                        val = shared_strings[int(v_el.text)]
                    elif v_el is not None and v_el.text is not None:
                        val = v_el.text
                    cells[col] = val.strip()
                rows[rnum] = cells
            result[name] = rows
    return result


def build_payload(xlsx_path: str) -> dict:
    sheets = load_sheet_rows(xlsx_path, {"簡報資料來源", "下拉選單設定"})
    if "簡報資料來源" not in sheets:
        raise RuntimeError("找不到《簡報資料來源》工作表，請確認匯出檔案正確。")

    # 讀取公壇清單
    temples = []
    if "下拉選單設定" in sheets:
        for rnum in range(5, 21):
            val = sheets["下拉選單設定"].get(rnum, {}).get("A", "")
            if val:
                temples.append(val)
    if not temples:
        temples = list(DEFAULT_TEMPLES)

    # 僅讀取《簡報資料來源》A~G 七個去個資欄位
    src = sheets["簡報資料來源"]
    records = []
    for rnum in sorted(src.keys()):
        if rnum < 2:
            continue
        row = src[rnum]
        status = row.get("A", "")
        identity = row.get("B", "")
        temple = row.get("C", "")
        if not status and not identity and not temple:
            continue
        records.append({
            "status": status or "未填寫",
            "identity": identity or "未填寫",
            "sector": map_identity_to_sector(identity),
            "temple": temple or "未填寫",
            "studyClass": row.get("D", "") or "尚未參班",
            "title": row.get("E", "") or "道親",
            "functionalGroup": row.get("F", "") or "未分組",
            "cadreTier": row.get("G", "") or "未指定",
        })

    formal = [x for x in records if x["status"] == "已納入正式名冊"]
    formal_volunteers = [x for x in formal if x["sector"] in ("社會界", "學界")]

    known_statuses = {"已納入正式名冊", "待聯繫", "已面談", "暫緩／不納入"}
    status_counts = {
        "formal": sum(1 for x in records if x["status"] == "已納入正式名冊"),
        "pendingContact": sum(1 for x in records if x["status"] == "待聯繫"),
        "interviewed": sum(1 for x in records if x["status"] == "已面談"),
        "deferred": sum(1 for x in records if x["status"] == "暫緩／不納入"),
        "other": sum(1 for x in records if x["status"] not in known_statuses),
    }

    sector_keys = ["社會界", "學界", "青少年界"]
    sectors = []
    for sec in sector_keys:
        sectors.append({
            "key": sec,
            "total": sum(1 for x in records if x["sector"] == sec),
            "formal": sum(1 for x in formal if x["sector"] == sec),
            "pendingContact": sum(1 for x in records if x["sector"] == sec and x["status"] == "待聯繫"),
            "interviewed": sum(1 for x in records if x["sector"] == sec and x["status"] == "已面談"),
            "deferred": sum(1 for x in records if x["sector"] == sec and x["status"] == "暫緩／不納入"),
        })
    other_sector_total = sum(1 for x in records if x["sector"] not in sector_keys)
    if other_sector_total > 0:
        sectors.append({
            "key": "其他",
            "total": other_sector_total,
            "formal": sum(1 for x in formal if x["sector"] not in sector_keys),
            "pendingContact": sum(1 for x in records if x["sector"] not in sector_keys and x["status"] == "待聯繫"),
            "interviewed": sum(1 for x in records if x["sector"] not in sector_keys and x["status"] == "已面談"),
            "deferred": sum(1 for x in records if x["sector"] not in sector_keys and x["status"] == "暫緩／不納入"),
        })

    temple_stats = []
    for t in temples:
        temple_stats.append({
            "temple": t,
            "total": sum(1 for x in records if x["temple"] == t),
            "formal": sum(1 for x in formal if x["temple"] == t),
            "pending": sum(1 for x in records if x["temple"] == t and x["status"] in ("待聯繫", "已面談")),
        })
    active_temples_count = sum(1 for x in temple_stats if x["total"] > 0)
    other_temple_total = sum(1 for x in records if x["temple"] not in temples)
    if other_temple_total > 0:
        temple_stats.append({
            "temple": "其他／未填寫",
            "total": other_temple_total,
            "formal": sum(1 for x in formal if x["temple"] not in temples),
            "pending": sum(1 for x in records if x["temple"] not in temples and x["status"] in ("待聯繫", "已面談")),
        })

    functional_groups = [
        {"group": g, "formal": sum(1 for x in formal_volunteers if x["functionalGroup"] == g)}
        for g in FUNCTIONAL_GROUPS
    ]
    assigned_volunteers = sum(g["formal"] for g in functional_groups)
    unassigned_volunteers = len(formal_volunteers) - assigned_volunteers

    classes = [
        {
            "name": c,
            "formal": sum(1 for x in formal if x["studyClass"] == c),
            "total": sum(1 for x in records if x["studyClass"] == c),
        }
        for c in CLASSES_ORDER
    ]
    other_class_total = sum(1 for x in records if x["studyClass"] not in CLASSES_ORDER)
    if other_class_total > 0:
        classes.append({
            "name": "其他",
            "formal": sum(1 for x in formal if x["studyClass"] not in CLASSES_ORDER),
            "total": other_class_total,
        })

    titles = [
        {
            "name": t,
            "formal": sum(1 for x in formal if x["title"] == t),
            "total": sum(1 for x in records if x["title"] == t),
        }
        for t in TITLES_ORDER
    ]
    other_title_total = sum(1 for x in records if x["title"] not in TITLES_ORDER)
    if other_title_total > 0:
        titles.append({
            "name": "其他",
            "formal": sum(1 for x in formal if x["title"] not in TITLES_ORDER),
            "total": other_title_total,
        })

    cadre_tiers = [
        {"tier": tier, "formal": sum(1 for x in formal if x["cadreTier"] == tier)}
        for tier in CADRE_TIERS
    ]
    other_tier_formal = sum(1 for x in formal if x["cadreTier"] not in CADRE_TIERS)
    if other_tier_formal > 0:
        cadre_tiers.append({
            "tier": "未指定／其他",
            "formal": other_tier_formal,
        })
    core_count = sum(1 for x in formal if x["cadreTier"] == "核心策劃")
    reserve_count = sum(1 for x in formal if x["cadreTier"] == "儲備核心")

    tz_tw = datetime.timezone(datetime.timedelta(hours=8))
    now_str = datetime.datetime.now(tz_tw).strftime("%Y-%m-%d %H:%M:%S")

    return {
        "meta": {
            "title": "澎湖崇慧青少年志工隊－組織與名冊統計",
            "generatedAt": now_str,
            "timezone": "Asia/Taipei",
            "sourceMode": "snapshot",
            "deidentified": True,
            "piiNotice": "本資料完全排除姓名、電話、LINE ID、出生年月日、緊急聯絡人與推薦人姓名，僅含去個資統計與組織分類。",
        },
        "summary": {
            "totalRegistered": len(records),
            "formalCount": status_counts["formal"],
            "pendingContactCount": status_counts["pendingContact"],
            "interviewedCount": status_counts["interviewed"],
            "deferredCount": status_counts["deferred"],
            "otherStatusCount": status_counts["other"],
            "conversionRate": round(status_counts["formal"] / len(records), 4) if records else 0,
            "totalTemples": len(temples),
            "activeTemples": active_temples_count,
            "formalVolunteersCount": len(formal_volunteers),
            "assignedVolunteersCount": assigned_volunteers,
            "unassignedVolunteersCount": unassigned_volunteers,
            "groupingRate": round(assigned_volunteers / len(formal_volunteers), 4) if formal_volunteers else 0,
            "coreCount": core_count,
            "coreTargetMin": 3,
            "coreTargetMax": 5,
            "coreAchievementRate": round(core_count / 3, 4),
            "reserveCount": reserve_count,
        },
        "sectors": sectors,
        "temples": temple_stats,
        "functionalGroups": functional_groups,
        "classes": classes,
        "titles": titles,
        "cadreTiers": cadre_tiers,
        "deidentifiedRows": formal,
    }


def main():
    parser = argparse.ArgumentParser(description="產出去個資的簡報統計 JSON")
    parser.add_argument("--input", required=True, help="匯出之試算表 .xlsx 路徑")
    parser.add_argument("--output", required=True, help="輸出之去個資 JSON 路徑（如 public/data.json）")
    args = parser.parse_args()

    payload = build_payload(args.input)
    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    s = payload["summary"]
    print(f"[OK] 已產出去個資統計檔：{args.output}")
    print(f"     總登錄 {s['totalRegistered']} 人｜已納入正式 {s['formalCount']} 人｜涵蓋公壇 {s['activeTemples']}/{s['totalTemples']} 壇")


if __name__ == "__main__":
    main()
