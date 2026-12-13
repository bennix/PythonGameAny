"""Pipe the output directly to wrangler secret bulk. Keep the sheet outside Git."""
import json, sys
import openpyxl
ws = openpyxl.load_workbook(sys.argv[1], data_only=True).active
assert ws['B4'].value == '学号'
ids = [str(c.value).strip() for c in ws['B'][4:] if c.value is not None]
assert ids and all(s.isascii() and s.isalnum() and len(s)==11 for s in ids)
assert len(ids)==len({s.lower() for s in ids})
print(json.dumps({'CLASS_IDS':json.dumps(ids)}))
