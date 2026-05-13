import chromadb

client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(name="sports_knowledge")

# Mock sports data to ground the AI
data = [
    {
        "id": "ipl_2024_info",
        "text": "The IPL 2024 final took place at M. A. Chidambaram Stadium, Chennai. Kolkata Knight Riders (KKR) defeated Sunrisers Hyderabad (SRH) by 8 wickets.",
        "metadata": {"sport": "cricket", "type": "result"}
    },
    {
        "id": "kkr_style",
        "text": "KKR's 2024 strategy was built on aggressive opening starts by Sunil Narine and disciplined bowling in the powerplay.",
        "metadata": {"team": "KKR", "type": "tactical"}
    },
    {
        "id": "srh_style",
        "text": "SRH focused on setting record-breaking totals in 2024, led by Travis Head and Abhishek Sharma's explosive batting.",
        "metadata": {"team": "SRH", "type": "tactical"}
    }
]

print("Ingesting initial sports knowledge into ChromaDB...")
collection.add(
    documents=[d["text"] for d in data],
    metadatas=[d["metadata"] for d in data],
    ids=[d["id"] for d in data]
)
print("Ingestion complete.")
