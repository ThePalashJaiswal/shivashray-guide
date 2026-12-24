"""Old Streamlit address: sends visitors to version 2 of the guide."""
import streamlit as st

URL = "https://thepalashjaiswal.github.io/shivashray-guide/"

st.set_page_config(page_title="Shivashray guide", layout="centered")
st.title("The Shivashray guide has moved")
st.write("The new guide follows your location and speaks each turn. / नया गाइड आपकी लोकेशन के साथ चलता है और हर मोड़ बोलकर बताता है।")
st.link_button("Open the new guide / नया गाइड खोलें", URL, type="primary", use_container_width=True)
