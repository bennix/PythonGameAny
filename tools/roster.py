"""Run with the admin and admin2 workbooks, in order. Pipe to wrangler secret bulk."""
import json
import re
import sys

import openpyxl


def classroom(path, admin):
    ws = openpyxl.load_workbook(path, data_only=True).active
    term = re.search(r"(\d{4}-\d{4})学年(\d+)学期", str(ws["A1"].value))
    course = re.search(r"序号[：:]\s*([\w.-]+)\s+课程名称[：:]\s*(\S+)", str(ws["A2"].value))
    if not term or not course or ws["B4"].value != "学号":
        raise ValueError(f"{admin} 的表头与点名表不匹配")
    ids = [str(c.value).strip() for c in ws["B"][4:] if c.value is not None]
    if not ids or not all(re.fullmatch(r"[a-zA-Z0-9]{11}", s) for s in ids):
        raise ValueError(f"请检查 {admin} 班的学号格式")
    return dict(term=f"{term[1]} 学年第 {term[2]} 学期", code=course[1],
                title=course[2], admin=admin, students=ids)


if __name__ == "__main__":
    first, second = sys.argv[1:]
    rooms = [classroom(first, "admin"), classroom(second, "admin2")]
    all_ids = [s.lower() for room in rooms for s in room["students"]]
    if len(all_ids) != len(set(all_ids)) or rooms[0]["code"] == rooms[1]["code"]:
        raise ValueError("检测到重复学号或重复教学班号，未上传")
    print(json.dumps({"CLASSROOMS": json.dumps(rooms, ensure_ascii=False)}))
