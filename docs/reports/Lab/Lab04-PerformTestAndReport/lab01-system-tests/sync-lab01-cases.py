"""Export the 99 Lab01 procedures from the original XLS without editing it."""

import hashlib
import json
from pathlib import Path

import win32com.client


folder = Path(__file__).resolve().parent
source = folder.parent.parent / "Lab01-WritingBlackBoxTestCase/Movie_Ticket_Lab01_Black_Box_Test_Cases.xls"
target = folder / "lab01-cases.json"

excel = win32com.client.DispatchEx("Excel.Application")
excel.Visible = False
excel.DisplayAlerts = False
try:
    book = excel.Workbooks.Open(str(source), ReadOnly=True, UpdateLinks=0)
    try:
        cases = []
        for sheet in book.Worksheets:
            if not sheet.Name.startswith("3."):
                continue
            group = sheet.Name.split(" ", 1)[0]
            for row in range(10, sheet.UsedRange.Rows.Count + 1):
                case_id = sheet.Cells(row, 1).Value
                if not isinstance(case_id, str) or not case_id.startswith("TC-"):
                    continue
                cases.append({
                    "id": case_id,
                    "group": group,
                    "sheet": sheet.Name,
                    "title": sheet.Cells(row, 2).Value or "",
                    "steps": sheet.Cells(row, 3).Value or "",
                    "expected": sheet.Cells(row, 4).Value or "",
                    "preconditions": sheet.Cells(row, 5).Value or "",
                    "requirement": sheet.Cells(row, 8).Value or "",
                })
        if len(cases) != 99 or len({case["id"] for case in cases}) != 99:
            raise RuntimeError("Lab01 source must contain 99 unique case IDs")
        output = {
            "schemaVersion": 1,
            "source": source.name,
            "sourceSha256": hashlib.sha256(source.read_bytes()).hexdigest(),
            "cases": cases,
        }
        target.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Exported {len(cases)} Lab01 cases to {target}")
    finally:
        book.Close(False)
finally:
    excel.Quit()
