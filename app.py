"""Streamlit entry point for the browser-based Automata Lab."""

from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components


st.set_page_config(
    page_title="Automata Lab",
    page_icon="🔁",
    layout="wide",
    initial_sidebar_state="collapsed",
)

html_file = Path(__file__).parent / "automata.html"
if not html_file.is_file():
    st.error("The simulator file automata.html is missing from this repository.")
else:
    # Keep the complete interactive HTML app isolated from Streamlit's own page.
    components.html(
        html_file.read_text(encoding="utf-8"),
        height=1800,
        scrolling=True,
        tab_index=0,
    )

