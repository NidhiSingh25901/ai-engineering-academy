"""Real LlamaIndex indexing with mock embeddings; no semantic quality claim."""
from llama_index.core import Document,VectorStoreIndex,Settings
from llama_index.core.embeddings import MockEmbedding
from llama_index.core.llms import MockLLM
from core import DATA,allowed,tokenize

def index_for(role):
    Settings.tokenizer=tokenize
    Settings.embed_model=MockEmbedding(embed_dim=8)
    Settings.llm=MockLLM(max_tokens=32)
    docs=[Document(text=d["text"],metadata={"source_id":d["id"]}) for d in DATA["documents"] if allowed(d["role"],role)]
    return VectorStoreIndex.from_documents(docs)

if __name__=="__main__":
    results=index_for("reader").as_retriever(similarity_top_k=3).retrieve("refund")
    ids=[r.node.metadata["source_id"] for r in results]
    assert ids and "staff-v1" not in ids
    print("Retrieved fixture source IDs:",ids)
    print("PASS: index wiring and scope; mock embeddings do NOT measure semantic retrieval")
