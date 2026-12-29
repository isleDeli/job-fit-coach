"""Job Fit & Skill Gap Coach: the Streamlit screen. All logic lives in pipeline.py."""

import streamlit as st

import pipeline

st.set_page_config(page_title="Job Fit Coach", page_icon="🎯", layout="wide")
st.title("Job Fit & Skill Gap Coach")
st.caption("Name a role, add your resume, and see which skills employers want, "
           "which ones you already prove, and what to build next.")

# ---------- Inputs ----------

left, right = st.columns(2)

with left:
    st.subheader("1. Target role")
    mode = st.radio("Job input", ["Search live postings", "Paste one posting"], horizontal=True)
    role = st.text_input("Job title", value="Data Analyst")
    if mode == "Search live postings":
        location = st.text_input("Location", value="Chicago")
        limit = st.slider("Postings to collect", 10, 50, 25, step=5)
        use_saved = st.checkbox("Use saved sample (skip the scraper)", value=False)
        pasted_posting = ""
    else:
        location, limit, use_saved = "", 0, False
        pasted_posting = st.text_area("Paste the job posting", height=250)

with right:
    st.subheader("2. Your resume")
    resume_file = st.file_uploader("Upload a PDF", type=["pdf"])
    resume_text = st.text_area("...or paste the text", height=250)

run = st.button("Analyze", type="primary", use_container_width=True)

# ---------- Run ----------

if run:
    if not role.strip():
        st.error("Enter a job title.")
        st.stop()
    if not resume_file and not resume_text.strip():
        st.error("Upload a resume PDF or paste the resume text.")
        st.stop()
    if mode == "Paste one posting" and not pasted_posting.strip():
        st.error("Paste a job posting.")
        st.stop()

    with st.status("Working...", expanded=True) as status:
        if mode == "Paste one posting":
            postings = pipeline.posting_from_paste(pasted_posting)
        else:
            postings = None
            if not use_saved:
                st.write(f"Collecting up to {limit} postings for {role} in {location} (about a minute)...")
                try:
                    raw = pipeline.fetch_postings(role, location, limit)
                    postings = pipeline.prepare_postings(raw)
                    pipeline.save_sample(role, location, postings)
                    st.write(f"Collected {len(raw)} postings, {len(postings)} usable after cleanup.")
                except Exception as e:
                    st.warning(f"Live scrape failed ({e}). Falling back to the saved sample.")
            if not postings:
                postings = pipeline.load_sample(role, location)
                if not postings:
                    status.update(label="No postings", state="error")
                    st.error("No live postings and no saved sample. Run one live search first.")
                    st.stop()
                st.write(f"Loaded {len(postings)} postings from the saved sample.")

        st.write("Comparing your resume with the postings...")
        try:
            report = pipeline.analyze(
                role,
                postings,
                resume_text=resume_text,
                resume_pdf=resume_file.getvalue() if resume_file else None,
            )
        except Exception as e:
            status.update(label="Analysis failed", state="error")
            st.error(f"Analysis failed: {e}")
            st.stop()
        status.update(label="Done", state="complete", expanded=False)

    st.session_state["report"] = report
    st.session_state["postings"] = postings
    st.session_state["role"] = role

# ---------- Report ----------

report = st.session_state.get("report")
if report:
    postings = st.session_state["postings"]
    st.divider()
    st.header(f"Report: {st.session_state['role']}")

    skills = report["skills"]
    counts = {g: sum(1 for s in skills if s["grade"] == g) for g in ("Strong", "Partial", "Missing")}
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Fit score", f"{report['fit_score']}%")
    c2.metric("Strong", counts["Strong"])
    c3.metric("Partial", counts["Partial"])
    c4.metric("Missing", counts["Missing"])
    st.caption(f"Based on {report['postings_analyzed']} postings. "
               f"Tokens used: {sum(u['input_tokens'] for u in report['usage']):,} in, "
               f"{sum(u['output_tokens'] for u in report['usage']):,} out.")

    st.subheader("Skills employers ask for")
    icon = {"Strong": "🟢 Strong", "Partial": "🟡 Partial", "Missing": "🔴 Missing"}
    n = report["postings_analyzed"] or 1
    st.dataframe(
        [{
            "Skill": s["name"],
            "Category": s["category"],
            "Share of postings": f"{round(100 * s['postings_count'] / n)}%",
            "Required in": s["required_count"],
            "Your resume": icon[s["grade"]],
            "Evidence": s["evidence"],
        } for s in skills],
        use_container_width=True,
        hide_index=True,
    )

    st.subheader("Projects to close the gaps")
    cols = st.columns(len(report["projects"]) or 1)
    for col, p in zip(cols, report["projects"]):
        with col.container(border=True):
            st.markdown(f"#### {p['title']}")
            st.write(p["brief"])
            st.markdown("**Closes:** " + ", ".join(p["gaps_closed"]))
            st.markdown(f"**Builds on:** {p['builds_on']}")
            st.markdown("**Tech:** " + ", ".join(p["tech"]))
            st.markdown(f"**Effort:** about {p['effort_weeks']} weeks")
            st.markdown("**Milestones**")
            for i, m in enumerate(p["milestones"], 1):
                st.markdown(f"{i}. {m}")
            st.markdown("**Resume bullet when done**")
            st.info(p["resume_bullet"])

    if any(p["url"] for p in postings):
        with st.expander(f"Postings used ({len(postings)})"):
            for p in postings:
                if p["url"]:
                    st.markdown(f"- [{p['title']}]({p['url']}) · {p['company']}")
