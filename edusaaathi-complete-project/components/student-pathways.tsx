import Link from "next/link";
import { EnquiryTrigger } from "@/components/enquiry-trigger";
import { ArrowRightIcon } from "@/components/icons";

const PATHWAYS = [
  {
    id: "ug-aspirants",
    stage: "AFTER CLASS 12",
    title: "Undergraduate Admissions",
    description:
      "Compare BCA, BBA, B.Tech, and B.Com programmes, check 10+2 eligibility, and explore partner colleges.",
    cta: "Explore UG Universities",
    href: "/universities",
    type: "link" as const,
  },
  {
    id: "pg-aspirants",
    stage: "GRADUATES & MBA",
    title: "Postgraduate & Management",
    description:
      "Shortlist MBA, MCA, and specialized postgraduate programmes with clear fee structures and intake timelines.",
    cta: "Browse PG Options",
    href: "/universities",
    type: "link" as const,
  },
  {
    id: "working-pros",
    stage: "FLEXIBLE LEARNING",
    title: "Online & Skill Programmes",
    description:
      "Discover career-focused certifications and flexible degrees designed to fit alongside your work schedule.",
    cta: "View Course Guides",
    href: "/courses",
    type: "link" as const,
  },
  {
    id: "personal-counselling",
    stage: "1-ON-1 GUIDANCE",
    title: "Unsure Where to Start?",
    description:
      "Speak directly with an EduSaathi education counsellor to shortlist courses and universities for your goals.",
    cta: "Book Free Counselling",
    type: "enquiry" as const,
  },
];

export function StudentPathways() {
  return (
    <section className="pathways-section section-pad" aria-labelledby="pathways-title">
      <div className="page-wrap">
        <div className="section-heading section-heading--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" /> PERSONALISED PATHWAYS
            </p>
            <h2 id="pathways-title">
              Guidance Built Around<br />
              <em>Your Next Step</em>
            </h2>
          </div>
          <div className="section-heading__aside">
            <p>
              Whether you are finishing school, planning a postgraduate degree, or upskilling, start from the stage that matches you.
            </p>
          </div>
        </div>

        <div className="pathways-grid">
          {PATHWAYS.map((item) => (
            <article key={item.id} className={`pathway-card pathway-card--${item.id}`}>
              <header className="pathway-card__head">
                <span className="pathway-card__stage">{item.stage}</span>
                <h3>{item.title}</h3>
              </header>
              <p className="pathway-card__desc">{item.description}</p>
              <footer className="pathway-card__foot">
                {item.type === "enquiry" ? (
                  <EnquiryTrigger className="pathway-card__action">
                    <span>{item.cta}</span>
                    <ArrowRightIcon />
                  </EnquiryTrigger>
                ) : (
                  <Link href={item.href} className="pathway-card__action card-link">
                    <span>{item.cta}</span>
                    <ArrowRightIcon />
                  </Link>
                )}
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
