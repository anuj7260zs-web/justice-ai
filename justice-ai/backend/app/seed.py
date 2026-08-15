import random
from datetime import datetime, timedelta, date, time
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, Base, engine
from app.core.security import get_password_hash
from app.models.user import User
from app.models.court import Court, Courtroom
from app.models.case import Case, Party
from app.models.document import Document, DocumentPage
from app.models.summary import Summary, SummaryCitation
from app.models.priority import PriorityScore
from app.models.hearing import Hearing
from app.models.recommendation import AIRecommendation
from app.services.priority_service import PriorityService

def seed_database():
    print("Initializing Database tables...")
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        # Check if already seeded
        if db.query(User).filter(User.email == "judge@justice.gov").first():
            print("Database already contains seed data. Skipping...")
            return

        print("Seeding Courts & Courtrooms...")
        demo_court = Court(
            name="High Court of Judicature — Commercial & Appellate Bench",
            location="New Delhi",
            court_type="High Court"
        )
        db.add(demo_court)
        db.flush()

        courtrooms = []
        for i in range(1, 6):
            cr = Courtroom(court_id=demo_court.id, name=f"Courtroom #{i}", capacity=60, availability=True)
            db.add(cr)
            courtrooms.append(cr)
        db.flush()

        print("Seeding Users & Roles...")
        judge_user = User(
            name="Justice A. K. Sharma",
            email="judge@justice.gov",
            password_hash=get_password_hash("Judge@123"),
            role="Judge",
            court_id=demo_court.id
        )
        clerk_user = User(
            name="Ramesh Kumar (Court Clerk)",
            email="clerk@justice.gov",
            password_hash=get_password_hash("Clerk@123"),
            role="Court Clerk",
            court_id=demo_court.id
        )
        court_admin = User(
            name="Sunita Verma (Court Administrator)",
            email="courtadmin@justice.gov",
            password_hash=get_password_hash("Admin@123"),
            role="Court Administrator",
            court_id=demo_court.id
        )
        sys_admin = User(
            name="System Administrator",
            email="sysadmin@justice.gov",
            password_hash=get_password_hash("SysAdmin@123"),
            role="System Administrator",
            court_id=demo_court.id
        )

        db.add_all([judge_user, clerk_user, court_admin, sys_admin])
        db.flush()

        print("Seeding 60 Demo Cases across various categories...")
        case_types = ["Criminal", "Commercial", "Writ", "Civil", "Family"]
        urgencies = ["Low", "Normal", "High", "Critical"]
        statuses = ["Pending", "Under Review", "Hearing Scheduled"]

        petitioner_names = ["Apex Infrastructure Ltd.", "Union of India", "Dr. Rajesh Gupta", "Sharma Electronics Corp", "Smt. Kamala Devi", "Green Energy Global Inc.", "State Bank of India", "Vanguard Logistics", "Priya Textiles Pvt Ltd", "Anand Brothers Construction"]
        respondent_names = ["State of Delhi", "Municipal Corporation of Delhi", "Varun Infra Services", "National Highway Authority", "M/s Precision Tech Solutions", "Rohan Engineering Co.", "Department of Income Tax", "Central Pollution Control Board", "Metro Rail Corp", "Future Tech Enterprises"]

        priority_service = PriorityService(db)

        for i in range(1, 61):
            c_type = random.choice(case_types)
            prefix = "CR" if c_type == "Criminal" else ("COM" if c_type == "Commercial" else ("WP" if c_type == "Writ" else ("CIV" if c_type == "Civil" else "FA")))
            year = random.choice([2018, 2019, 2020, 2021, 2022, 2023, 2024])
            c_number = f"{prefix}-{year}-{1000 + i}"
            
            p_name = random.choice(petitioner_names)
            r_name = random.choice(respondent_names)
            title = f"{p_name} v. {r_name}"

            days_ago = (2024 - year) * 365 + random.randint(10, 300)
            filing_dt = datetime.utcnow() - timedelta(days=days_ago)

            deadline = datetime.utcnow() + timedelta(days=random.randint(5, 90)) if random.random() > 0.4 else None
            urgency = "Critical" if (deadline and (deadline - datetime.utcnow()).days <= 15) else random.choice(urgencies)

            case_item = Case(
                case_number=c_number,
                title=title,
                case_type=c_type,
                filing_date=filing_dt,
                status=random.choice(statuses),
                urgency_level=urgency,
                statutory_deadline=deadline,
                estimated_duration=random.choice([30, 45, 60, 90]),
                assigned_judge_id=judge_user.id,
                priority_status="Pending Review"
            )
            case_item.parties.append(Party(name=p_name, party_type="Petitioner"))
            case_item.parties.append(Party(name=r_name, party_type="Respondent"))

            db.add(case_item)
            db.flush()

            # Calculate deterministic priority score
            priority_service.calculate_priority(case_item)

            # Add sample document & summary for first 15 cases
            if i <= 15:
                doc = Document(
                    case_id=case_item.id,
                    filename=f"{c_number}_Main_Petition.pdf",
                    document_type="Petition",
                    file_path=f"./uploads/demo_{i}.pdf",
                    processing_status="Completed",
                    ocr_required=False
                )
                db.add(doc)
                db.flush()

                p1 = DocumentPage(
                    document_id=doc.id,
                    page_number=1,
                    extracted_text=f"High Court Case {c_number}. {title}. Filed on {filing_dt.strftime('%d %B %Y')}. The petitioner challenges arbitrary administrative action and seeks compensation.",
                    ocr_confidence=0.98
                )
                p2 = DocumentPage(
                    document_id=doc.id,
                    page_number=2,
                    extracted_text=f"Petitioner contends contractual terms were breached under Section 73 of the Indian Contract Act. Total damages claimed: ₹1,50,00,000.",
                    ocr_confidence=0.96
                )
                db.add_all([p1, p2])
                db.flush()

                sum_text = f"""### DEMO CASE OVERVIEW (NOT REAL COURT RECORD)

**Case Number:** {c_number}
**Title:** {title}
**Case Type:** {c_type}

---

### KEY FACTS
1. The petition was filed on **{filing_dt.strftime('%d %B %Y')}** regarding legal disputes under {c_type} jurisdiction. [Source: Page 1, Para 1]
2. Petitioner contends contractual terms were breached under Section 73 of the Indian Contract Act. [Source: Page 2, Para 1]

---

### APPLICABLE LEGAL SECTIONS
* **Section 73, Indian Contract Act, 1872** — Compensation for loss or damage caused by breach.
* **Article 226, Constitution of India** — Power of High Courts to issue certain writs.

---

### AI CONFIDENCE & STATUS
Confidence: **93%** | Grounded in 2 document pages.
*DEMO DATA — NOT REAL COURT RECORDS*
"""
                summary = Summary(
                    case_id=case_item.id,
                    document_id=doc.id,
                    summary_text=sum_text,
                    confidence=0.93,
                    model_version="v1.0-rag-demo"
                )
                summary.citations.append(SummaryCitation(
                    claim_text=f"The petition was filed on {filing_dt.strftime('%d %B %Y')}.",
                    document_id=doc.id,
                    page_number=1,
                    paragraph_reference=1,
                    source_text=f"Filed on {filing_dt.strftime('%d %B %Y')}",
                    confidence=0.96
                ))
                summary.citations.append(SummaryCitation(
                    claim_text="Petitioner contends contractual terms were breached under Section 73.",
                    document_id=doc.id,
                    page_number=2,
                    paragraph_reference=1,
                    source_text="Petitioner contends contractual terms were breached under Section 73",
                    confidence=0.92
                ))
                db.add(summary)
                db.flush()

                # Add sample hearing
                if i <= 8:
                    h_date = date.today() + timedelta(days=i + 2)
                    hearing = Hearing(
                        case_id=case_item.id,
                        judge_id=judge_user.id,
                        courtroom_id=random.choice(courtrooms).id,
                        scheduled_date=h_date,
                        start_time=time(10, 30),
                        end_time=time(11, 15),
                        status="Scheduled",
                        approved_by=judge_user.id
                    )
                    db.add(hearing)

                # Add sample AI Recommendation entry
                rec = AIRecommendation(
                    case_id=case_item.id,
                    recommendation_type="Priority",
                    recommendation_data={
                        "priority_score": case_item.priority_score,
                        "urgency": case_item.urgency_level,
                        "reason": "Calculated by deterministic backend scoring engine based on age, severity, and statutory deadline."
                    },
                    confidence=0.95,
                    status="Pending"
                )
                db.add(rec)

        db.commit()
        print("✅ Seed script executed successfully! Created 4 users, 1 court, 5 courtrooms, 60 cases, summaries, and hearings.")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
