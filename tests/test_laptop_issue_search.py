"""Search in the laptop tracker covers every data field of a ticket."""
import pytest

from app.models.student import Student
from app.services.laptop_issue_service import list_issues, list_laptops_with_issues


def _setup(client, db_session) -> dict:
    db_session.add(Student(stamnummer="SR001", naam="Peeters", voornaam="Jan", klas="5WE"))
    db_session.commit()
    resp = client.post("/api/laptops/link", json={"stamnummer": "SR001", "serial_number": "SRCH0001"})
    assert resp.status_code == 200, resp.text

    resp = client.post("/api/laptops", json={"is_reserve": True, "alias": "Reserve-Zeta"})
    assert resp.status_code == 200, resp.text
    reserve_id = resp.json()["id"]

    resp = client.post("/api/laptop-issues", json={
        "serial_number": "SRCH0001",
        "description": "Scharnier gebroken",
        "reported_date": "2026-03-14",
        "category": "Scherm",
        "reserve_laptop_id": reserve_id,
    })
    assert resp.status_code == 201, resp.text
    issue = resp.json()

    resp = client.patch(f"/api/laptop-issues/{issue['id']}", json={
        "status": "open", "solution": "Onderdeel besteld bij leverancier",
    })
    assert resp.status_code == 200, resp.text

    resp = client.post(f"/ui/laptop-issues/{issue['id']}/entries", data={"text": "Garantieaanvraag ingediend"})
    assert resp.status_code in (200, 201), resp.text

    # A second laptop without anything in common, to prove the filter narrows.
    resp = client.post("/api/laptop-issues", json={
        "serial_number": "OTHER001", "description": "Toets hapert", "reported_date": "2026-01-02",
    })
    assert resp.status_code == 201, resp.text
    return issue


@pytest.mark.parametrize("term", [
    "srch0001",          # serial number
    "scharnier",         # description
    "leverancier",       # solution
    "scherm",            # category
    "garantieaanvraag",  # timeline entry
    "reserve-zeta",      # reserve laptop alias
    "2026-03-14",        # reported date
    "peeters",           # student surname
    "jan peeters",       # full name
    "5we",               # class
    "sr001",             # stamnummer
])
def test_sidebar_search_matches_every_ticket_field(client, db_session, term):
    _setup(client, db_session)
    result = list_laptops_with_issues(db_session, search=term, statuses=["aangemeld", "open"])
    assert [r["serial_number"] for r in result] == ["SRCH0001"]


def test_sidebar_search_only_looks_at_tickets_in_selected_statuses(client, db_session):
    _setup(client, db_session)
    # The matching ticket is 'open'; with only 'aangemeld' selected it is not shown.
    assert list_laptops_with_issues(db_session, search="scharnier", statuses=["aangemeld"]) == []


def test_search_via_sidebar_route(client, db_session):
    _setup(client, db_session)
    resp = client.get("/ui/laptop-tracker/sidebar", params={"search": "leverancier"})
    assert resp.status_code == 200
    assert "SRCH0001" in resp.text
    assert "OTHER001" not in resp.text


def test_issue_list_search_matches_entries_and_solution(client, db_session):
    issue = _setup(client, db_session)
    assert [i["id"] for i in list_issues(db_session, search="garantieaanvraag")] == [issue["id"]]
    assert [i["id"] for i in list_issues(db_session, search="leverancier")] == [issue["id"]]
