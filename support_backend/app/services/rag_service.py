import os
import json
import chromadb
from chromadb.utils import embedding_functions
from groq import Groq
from dotenv import load_dotenv
from googleapiclient.discovery import build
from ddgs import DDGS  # Updated import to resolve renamed package warning

load_dotenv()

# 1. Setup Local Embeddings & ChromaDB
local_ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
client = chromadb.PersistentClient(path="./local_rag_db")
collection = client.get_or_create_collection("support_kb", embedding_function=local_ef)
faq_collection = client.get_or_create_collection("faq_kb", embedding_function=local_ef)

# 2. Setup Groq & External APIs
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")
groq_client = Groq(api_key=GROQ_API_KEY)

# --- AGENT TOOLS ---

def search_youtube(query):
    """Searches YouTube for relevant technical tutorials."""
    if not YOUTUBE_API_KEY:
        return None
    try:
        youtube = build("youtube", "v3", developerKey=YOUTUBE_API_KEY)
        request = youtube.search().list(q=query, part="snippet", maxResults=1, type="video")
        res = request.execute()
        if res['items']:
            video = res['items'][0]
            return {
                "title": video['snippet']['title'],
                "url": f"https://www.youtube.com/watch?v={video['id']['videoId']}",
                "source": "YouTube"
            }
    except Exception as e:
        print(f"YouTube Tool Error: {e}")
    return None

def search_web(query):
    """Searches the web for real-time solutions using the updated DDGS tool."""
    try:
        with DDGS() as ddgs:
            results = [r for r in ddgs.text(query, max_results=2)]
            if results:
                return {
                    "title": results[0]['title'],
                    "url": results[0]['href'],
                    "source": "Web Search"
                }
    except Exception as e:
        print(f"Web Tool Error: {e}")
    return None

# --- AGENTIC RAG LOGIC ---

async def ask_rag_bot(query: str):
    """Router Agent: Decides whether to use Internal Docs, YouTube, or the Web."""
    
    # Step 1: LLM decides the tool strategy
    router_prompt = f"""
    Analyze the user question: "{query}"
    Determine the best source of information:
    - INTERNAL: For company policy, leave, payroll, or internal Wi-Fi/Printers.
    - EXTERNAL: For any technical "How to", software fixes, coding bugs, or general news.

    Return ONLY JSON:
    {{"reasoning": "why this tool", "tool": "INTERNAL/EXTERNAL", "search_query": "refined query"}}
    """
    
    routing_res = groq_client.chat.completions.create(
        messages=[{"role": "user", "content": router_prompt}],
        model="llama-3.3-70b-versatile",
        response_format={"type": "json_object"}
    )
    decision = json.loads(routing_res.choices[0].message.content)
    
    context = ""
    suggested_links = []

    # Step 2: Execute based on Agent decision
    if decision['tool'] == "INTERNAL":
        results = collection.query(query_texts=[query], n_results=3)
        context = " ".join(results['documents'][0]) if results['documents'] else ""
    
    else:
        # Improved Logic: Consistently fetch both Web and YouTube results for external/technical queries
        
        # 1. Fetch Web Result (Website Link)
        web_res = search_web(decision['search_query'])
        if web_res: 
            suggested_links.append(web_res)
        
        # 2. Fetch YouTube Result (Video Link)
        yt_res = search_youtube(decision['search_query'])
        if yt_res: 
            suggested_links.append(yt_res)

        # Fallback to check if internal handbook has any partial match
        results = collection.query(query_texts=[query], n_results=2)
        context = " ".join(results['documents'][0]) if results['documents'] else "Check the resources below."

    # Step 3: Final Answer Generation
    chat_completion = groq_client.chat.completions.create(
        messages=[
            {"role": "system", "content": f"You are an Agentic Assistant. Context: {context}. Be concise and helpful."},
            {"role": "user", "content": query}
        ],
        model="llama-3.3-70b-versatile",
    )
    
    return {
        "answer": chat_completion.choices[0].message.content,
        "links": suggested_links,
        "source": decision['tool']
    }

# --- EXISTING MANAGEMENT FUNCTIONS ---

def load_txt_to_db(file_path: str):
    if not os.path.exists(file_path): return False
    with open(file_path, "r", encoding="utf-8") as f: text = f.read()
    chunk_size, overlap = 500, 100
    chunks = [text[i : i + chunk_size].strip() for i in range(0, len(text), chunk_size - overlap) if text[i : i + chunk_size].strip()]
    ids = [f"doc_{os.path.basename(file_path)}_{i}" for i in range(len(chunks))]
    collection.upsert(ids=ids, documents=chunks)
    return True

def load_faq_to_db(file_path: str):
    if not os.path.exists(file_path): return False
    with open(file_path, "r", encoding="utf-8") as f: content = f.read()
    pairs = [p.strip() for p in content.split("\n\n") if p.strip()]
    ids = [f"faq_{i}" for i in range(len(pairs))]
    faq_collection.upsert(ids=ids, documents=pairs)
    return True

def get_faqs_from_db():
    return faq_collection.get()['documents']

def get_uploaded_filenames(collection_type="kb"):
    coll = collection if collection_type == "kb" else faq_collection
    results = coll.get()
    filenames = {id_str.split('_')[1] for id_str in results['ids'] if len(id_str.split('_')) >= 2}
    return list(filenames)

def delete_file_from_db(filename, collection_type="kb"):
    coll = collection if collection_type == "kb" else faq_collection
    results = coll.get()
    ids_to_delete = [id_str for id_str in results['ids'] if filename in id_str]
    if ids_to_delete:
        coll.delete(ids=ids_to_delete)
        return True
    return False