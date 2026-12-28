from fastapi.testclient import TestClient
from app.main import app
from app.career_service import resume_readiness
from app.matching_service import calculate_skill_match, skill_supported_by_evidence

client=TestClient(app)

def test_readiness_full():
    report=resume_readiness({"programming_languages":["Python"],"projects":["Built API with 24 tests"],"education":["B.Tech"]})
    assert report["score"]==100
    assert all(c["passed"] for c in report["checks"])

def test_readiness_empty():
    assert resume_readiness({})["score"]==0

def test_readiness_endpoint():
    r=client.post("/resume-readiness",json={"resume_analysis":{"programming_languages":["Python"]}})
    assert r.status_code==200
    assert r.json()["score"]==30

def test_preferred_only_match():
    assert calculate_skill_match({"preferred_skills":["Python"]},{"programming_languages":["Python"]})["match_score"]==100

def test_duplicate_categories_and_substring():
    result=calculate_skill_match({"required_skills":["Git"],"preferred_skills":["Git","Docker"]},{"databases_and_tools":["GitHub"]})
    assert result["matched_skills"]==[]
    assert result["missing_preferred_skills"]==["docker"]
    assert not skill_supported_by_evidence("retrieval-augmented generation","built storage")
    assert not skill_supported_by_evidence("git","used github")
    assert not skill_supported_by_evidence("docker","no experience with docker")

def test_interview_endpoint(mocker):
    question={"category":"Technical","question":"Explain FastAPI.","answer_guidance":"Describe routing and validation."}
    mocker.patch("app.career_service.generate_json",return_value={"questions":[question]})
    r=client.post("/interview-prep",json={"job_analysis":{"required_skills":["FastAPI"]},"resume_analysis":{"frameworks_and_libraries":["FastAPI"]}})
    assert r.status_code==200
    assert r.json()["questions"]==[question]

def test_interview_requires_inputs():
    assert client.post("/interview-prep",json={"job_analysis":{},"resume_analysis":{}}).status_code==400

def test_interview_bad_ai_response(mocker):
    mocker.patch("app.career_service.generate_json",return_value={"questions":["invalid"]})
    r=client.post("/interview-prep",json={"job_analysis":{"required_skills":["FastAPI"]},"resume_analysis":{"frameworks_and_libraries":["FastAPI"]}})
    assert r.status_code==503

def test_matching_survives_recommendations_failure(mocker):
    mocker.patch("app.main.generate_skill_recommendations",side_effect=RuntimeError("unavailable"))
    r=client.post("/match-resume",json={"job_analysis":{"required_skills":["Python","Docker"]},"resume_analysis":{"programming_languages":["Python"]}})
    assert r.status_code==200
    assert r.json()["match_score"]==50
    assert r.json()["recommendations"]["recommendations"]==[]

def test_corrupt_pdf():
    r=client.post("/analyze-resume",files={"file":("resume.pdf",b"invalid pdf","application/pdf")})
    assert r.status_code==400

def test_full_candidate_workflow_with_mock_ai(mocker):
    """Real PDF parsing and deterministic matching, with model transport mocked."""
    from io import BytesIO
    from pypdf import PdfWriter
    from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

    writer=PdfWriter()
    page=writer.add_blank_page(width=612,height=792)
    font=DictionaryObject({NameObject("/Type"):NameObject("/Font"),NameObject("/Subtype"):NameObject("/Type1"),NameObject("/BaseFont"):NameObject("/Helvetica")})
    page[NameObject("/Resources")]=DictionaryObject({NameObject("/Font"):DictionaryObject({NameObject("/F1"):writer._add_object(font)})})
    stream=DecodedStreamObject()
    stream.set_data(b"BT /F1 14 Tf 72 700 Td (Python FastAPI project with 24 tests) Tj ET")
    page[NameObject("/Contents")]=writer._add_object(stream)
    buf=BytesIO();writer.write(buf)
    jd={"job_title":"Python Developer","required_skills":["Python","FastAPI"],"preferred_skills":["Docker"],"technical_skills":["Python","FastAPI","Docker"],"soft_skills":[],"experience_requirement":"0-1 years","main_responsibilities":["Build APIs"],"important_keywords":["Python"]}
    resume={"candidate_name":"Test Candidate","programming_languages":["Python"],"frameworks_and_libraries":["FastAPI"],"generative_ai_skills":[],"databases_and_tools":[],"soft_skills":[],"projects":["Python FastAPI project with 24 tests"],"education":["B.Tech"],"certifications":[],"coding_achievements":[]}
    recommendation={"recommendations":[{"skill":"docker","why_it_matters":"Packaging","what_to_learn":["Images"],"practice_task":"Build a container."}]}
    model=mocker.patch("app.ai_service.generate_json",side_effect=[jd,resume,recommendation])
    job_response=client.post("/analyze-job",json={"job_description":"Python Developer requires Python and FastAPI; Docker is preferred."})
    resume_response=client.post("/analyze-resume",files={"file":("sample.pdf",buf.getvalue(),"application/pdf")})
    assert job_response.status_code==resume_response.status_code==200
    assert "Python FastAPI project with 24 tests" in model.call_args_list[1].args[0]
    payload={"job_analysis":job_response.json()["analysis"],"resume_analysis":resume_response.json()["analysis"]}
    match_response=client.post("/match-resume",json=payload)
    assert match_response.status_code==200
    assert match_response.json()["match_score"]==70
    assert match_response.json()["missing_skills"]==["docker"]
    assert client.post("/resume-readiness",json={"resume_analysis":payload["resume_analysis"]}).json()["score"]==100
    mocker.patch("app.career_service.generate_json",return_value={"questions":[{"category":"Technical","question":"Explain REST APIs.","answer_guidance":"Discuss request and response."}]})
    assert client.post("/interview-prep",json=payload).status_code==200
