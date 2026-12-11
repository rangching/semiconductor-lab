// 開源工具包：只保留步驟 09–12 會用到的條目（網址與授權沿用原查證，查證日期見 updated）
window.TOOLKIT = {
 "updated": "2026-12-09",
 "layers": [
  {
   "id": "infra",
   "name": "基礎設施",
   "icon": "🏗️",
   "desc": "把整套平台用容器打包、加密連線並穩定部署到實驗室運作電腦上。"
  },
  {
   "id": "integrate",
   "name": "資料整合與自動化",
   "icon": "🔌",
   "desc": "從量測檔、Excel、表單等來源把資料接進來，並用工作流程自動搬運與通知。"
  },
  {
   "id": "docs",
   "name": "文件解析",
   "icon": "📄",
   "desc": "把 PDF、掃描檔與 SOP 轉成結構化文字與表格，供後續建模與檢索。"
  },
  {
   "id": "ontology",
   "name": "本體與知識圖譜",
   "icon": "🕸️",
   "desc": "定義儀器、樣品、批次等物件與關係，並存成可查詢的知識圖譜。"
  },
  {
   "id": "models",
   "name": "模型與推論",
   "icon": "🧠",
   "desc": "在本機或內網執行開放權重模型，資料不必送出校外。"
  },
  {
   "id": "retrieve",
   "name": "向量檢索",
   "icon": "🔎",
   "desc": "把文件與資料切片後做向量索引，支援語意搜尋與 RAG。"
  },
  {
   "id": "agent",
   "name": "Agent 與工具呼叫",
   "icon": "🤖",
   "desc": "讓 LLM 透過受控的工具與動作查資料、改資料、觸發流程。"
  },
  {
   "id": "apps",
   "name": "應用介面",
   "icon": "🖥️",
   "desc": "給學生與老師用的表單、看板與分析介面。"
  },
  {
   "id": "govern",
   "name": "治理、評測與可觀測",
   "icon": "🛡️",
   "desc": "管理誰能看什麼、追蹤資料血緣，並評測與監控 AI 的品質。"
  }
 ],
 "tools": [
  {
   "id": "docker-compose",
   "name": "Docker Compose",
   "layer": "infra",
   "role": "用一份 compose.yaml 把實驗室運作電腦上的資料庫、n8n、Neo4j、Ollama 等服務一起啟停。",
   "desc": "用 YAML 定義並一鍵啟停多容器應用的工具。",
   "url": "https://docs.docker.com/compose/",
   "docs": "https://docs.docker.com/compose/",
   "github": "https://github.com/docker/compose",
   "license": "Apache-2.0",
   "origin": "Docker, Inc.（美國）",
   "difficulty": 1,
   "core": false,
   "steps": [
    9
   ],
   "alt": [
    "Podman Compose",
    "Kubernetes"
   ],
   "note": "Compose 規格與 CLI 為開源；Docker Desktop 對大型企業（員工 250 人以上或年營收逾 1,000 萬美元）需付費訂閱，中小企業多半免費，但請自行確認。可改用 Docker Engine 或 Podman。"
  },
  {
   "id": "postgresql",
   "name": "PostgreSQL",
   "layer": "infra",
   "role": "存放量測紀錄、元件、批次與維護日誌等結構化資料表。",
   "desc": "功能完整的開源關聯式資料庫。",
   "url": "https://www.postgresql.org/",
   "docs": "https://www.postgresql.org/docs/",
   "github": "https://github.com/postgres/postgres",
   "license": "PostgreSQL License",
   "origin": "PostgreSQL Global Development Group（全球社群）",
   "difficulty": 1,
   "core": false,
   "steps": [
    9,
    10
   ],
   "alt": [
    "MySQL／MariaDB",
    "SQLite"
   ],
   "note": ""
  },
  {
   "id": "n8n",
   "name": "n8n",
   "layer": "integrate",
   "role": "監看量測檔資料夾，新檔案一到就觸發匯入與參數萃取；也負責排程提醒與通知。",
   "desc": "可自架的視覺化工作流程自動化平台。",
   "url": "https://n8n.io/",
   "docs": "https://docs.n8n.io/",
   "github": "https://github.com/n8n-io/n8n",
   "license": "Sustainable Use License（含 Enterprise 部分）",
   "origin": "n8n GmbH（德國）",
   "difficulty": 1,
   "core": false,
   "steps": [
    10,
    12
   ],
   "alt": [
    "Node-RED",
    "Apache Hop",
    "Apache Airflow"
   ],
   "note": "n8n 屬 fair-code，並非 OSI 定義的開源；自用或內部使用可免費，但不得把它當成產品轉售給客戶託管。FDE 替客戶部署前請先讀授權條款。"
  },
  {
   "id": "docling",
   "name": "Docling",
   "layer": "docs",
   "role": "把儀器手冊、SOP 的 PDF 解析成結構化文字與表格。",
   "desc": "可離線執行的文件解析函式庫，支援版面與表格辨識。",
   "url": "https://www.docling.ai/",
   "docs": "https://docling-project.github.io/docling/",
   "github": "https://github.com/docling-project/docling",
   "license": "MIT",
   "origin": "IBM Research（瑞士蘇黎世），現由 Linux Foundation 託管",
   "difficulty": 2,
   "core": false,
   "steps": [
    10
   ],
   "alt": [
    "Unstructured",
    "Apache Tika"
   ],
   "note": "對中文掃描檔的 OCR 品質需自行實測；必要時改用 Tesseract 或其他 OCR 引擎。"
  },
  {
   "id": "neo4j",
   "name": "Neo4j",
   "layer": "ontology",
   "role": "把儀器、探針針尖、樣品、批次、量測之間的關係存成圖，回答「這批為什麼漂移」。",
   "desc": "最廣為使用的原生圖形資料庫。",
   "url": "https://neo4j.com/",
   "docs": "https://neo4j.com/docs/",
   "github": "https://github.com/neo4j/neo4j",
   "license": "GPL-3.0（社群版）；企業版為商業授權",
   "origin": "Neo4j, Inc.（美國，營運據點含瑞典）",
   "difficulty": 2,
   "core": false,
   "steps": [
    9,
    11
   ],
   "alt": [
    "Apache Jena Fuseki",
    "Memgraph",
    "PostgreSQL＋Apache AGE"
   ],
   "note": "社群版為 GPLv3，且僅支援單機單一資料庫，不含叢集、進階權限與線上備份；規模變大須付費升級企業版。"
  },
  {
   "id": "linkml",
   "name": "LinkML",
   "layer": "ontology",
   "role": "用 YAML 描述本體（Instrument、Sample、Measurement…），再產生資料表與驗證規則。",
   "desc": "以 YAML 撰寫資料模型並轉出多種格式的建模語言。",
   "url": "https://linkml.io/",
   "docs": "https://linkml.io/linkml/",
   "github": "https://github.com/linkml/linkml",
   "license": "Apache-2.0",
   "origin": "LinkML 開源社群（美國，主要貢獻者來自勞倫斯柏克萊國家實驗室）",
   "difficulty": 2,
   "core": false,
   "steps": [
    9
   ],
   "alt": [
    "Protégé",
    "JSON Schema"
   ],
   "note": ""
  },
  {
   "id": "ollama",
   "name": "Ollama",
   "layer": "models",
   "role": "在本機執行語言模型與嵌入模型，實驗室資料不離開校內。",
   "desc": "一行指令下載並執行開放權重模型的工具。",
   "url": "https://ollama.com/",
   "docs": "https://docs.ollama.com/",
   "github": "https://github.com/ollama/ollama",
   "license": "MIT",
   "origin": "Ollama, Inc.（美國）",
   "difficulty": 1,
   "core": false,
   "steps": [
    11
   ],
   "alt": [
    "llama.cpp",
    "vLLM",
    "LM Studio"
   ],
   "note": "Ollama 本身為 MIT，但每個模型有各自授權，使用前要逐一確認。"
  },
  {
   "id": "pgvector",
   "name": "pgvector",
   "layer": "retrieve",
   "role": "把 SOP 與手冊的文字片段轉成向量，讓知識問答能依語意找資料。",
   "desc": "PostgreSQL 的向量相似度搜尋擴充套件。",
   "url": "https://github.com/pgvector/pgvector",
   "docs": "https://github.com/pgvector/pgvector#readme",
   "github": "https://github.com/pgvector/pgvector",
   "license": "PostgreSQL License",
   "origin": "Andrew Kane 與社群（美國）",
   "difficulty": 2,
   "core": false,
   "steps": [
    11
   ],
   "alt": [
    "Qdrant"
   ],
   "note": ""
  },
  {
   "id": "mcp",
   "name": "Model Context Protocol",
   "layer": "agent",
   "role": "讓 Agent 以標準方式呼叫預約、查詢、建立工單等工具，並限制可用的動作。",
   "desc": "讓 LLM 應用以標準方式連接工具與資料的開放協定。",
   "url": "https://modelcontextprotocol.io/",
   "docs": "https://modelcontextprotocol.io/docs/",
   "github": "https://github.com/modelcontextprotocol/python-sdk",
   "license": "MIT（SDK；新貢獻轉為 Apache-2.0）",
   "origin": "Anthropic（美國）發起，現由 Linux Foundation 旗下 Agentic AI Foundation 託管",
   "difficulty": 2,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "OpenAPI 工具呼叫",
    "LangChain tools"
   ],
   "note": ""
  },
  {
   "id": "pydantic-ai",
   "name": "Pydantic AI",
   "layer": "agent",
   "role": "用型別定義 Agent 的輸入輸出，讓提案格式固定、可驗證。",
   "desc": "以 Pydantic 為核心的 Python Agent 框架。",
   "url": "https://ai.pydantic.dev/",
   "docs": "https://ai.pydantic.dev/",
   "github": "https://github.com/pydantic/pydantic-ai",
   "license": "MIT",
   "origin": "Pydantic Services Inc.（英國／美國）",
   "difficulty": 2,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "LangGraph",
    "LlamaIndex"
   ],
   "note": ""
  },
  {
   "id": "neo4j-graphrag",
   "name": "Neo4j GraphRAG Python",
   "layer": "agent",
   "role": "沿著圖上的關係取回相關資料，再交給語言模型整理成答案。",
   "desc": "Neo4j 官方的 GraphRAG Python 套件。",
   "url": "https://neo4j.com/docs/neo4j-graphrag-python/current/",
   "docs": "https://neo4j.com/docs/neo4j-graphrag-python/current/",
   "github": "https://github.com/neo4j/neo4j-graphrag-python",
   "license": "Apache-2.0",
   "origin": "Neo4j, Inc.（美國）",
   "difficulty": 3,
   "core": false,
   "steps": [
    11
   ],
   "alt": [
    "LlamaIndex",
    "LangChain Neo4j"
   ],
   "note": ""
  },
  {
   "id": "nocodb",
   "name": "NocoDB",
   "layer": "apps",
   "role": "把預約表與維護日誌變成學生與老師都能填寫的表單介面。",
   "desc": "開源的 Airtable 替代品，可疊在現有資料庫上。",
   "url": "https://nocodb.com/",
   "docs": "https://nocodb.com/docs",
   "github": "https://github.com/nocodb/nocodb",
   "license": "Sustainable Use License（2026 年 1 月起；先前為 AGPL-3.0）",
   "origin": "NocoDB Inc.（美國）",
   "difficulty": 1,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "Baserow",
    "Appsmith"
   ],
   "note": "2026 年 1 月（v0.301.0）起由 AGPL-3.0 改為 Sustainable Use License，非 OSI 開源；自架與內部使用可，但不得作為託管服務提供給外部客戶。"
  },
  {
   "id": "metabase",
   "name": "Metabase",
   "layer": "apps",
   "role": "做儀器使用率、批次參數趨勢與針尖使用次數的儀表板。",
   "desc": "以拖拉方式做商業智慧報表的工具。",
   "url": "https://www.metabase.com/",
   "docs": "https://www.metabase.com/docs/latest/",
   "github": "https://github.com/metabase/metabase",
   "license": "AGPL-3.0（開源版）；進階功能為商業授權",
   "origin": "Metabase, Inc.（美國）",
   "difficulty": 1,
   "core": false,
   "steps": [
    10,
    12
   ],
   "alt": [
    "Apache Superset",
    "Streamlit"
   ],
   "note": "AGPL：若把 Metabase 修改後以網路服務提供給他人，須釋出修改後原始碼；內嵌分享功能在開源版有限制。"
  },
  {
   "id": "keycloak",
   "name": "Keycloak",
   "layer": "govern",
   "role": "管理學生、助理、老師的登入與角色權限。",
   "desc": "開源的身分識別與存取管理（SSO）系統。",
   "url": "https://www.keycloak.org/",
   "docs": "https://www.keycloak.org/documentation",
   "github": "https://github.com/keycloak/keycloak",
   "license": "Apache-2.0",
   "origin": "Red Hat（美國）捐贈予 CNCF",
   "difficulty": 3,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "Authentik",
    "Zitadel"
   ],
   "note": ""
  },
  {
   "id": "langfuse",
   "name": "Langfuse",
   "layer": "govern",
   "role": "記錄模型呼叫與評分，和 Phoenix 擇一即可。",
   "desc": "開源的 LLM 可觀測與提示詞管理平台。",
   "url": "https://langfuse.com/",
   "docs": "https://langfuse.com/docs",
   "github": "https://github.com/langfuse/langfuse",
   "license": "MIT（核心）；enterprise 目錄為商業授權",
   "origin": "Langfuse GmbH（德國柏林），2026 年 1 月起併入 ClickHouse, Inc.（美國）",
   "difficulty": 2,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "Arize Phoenix"
   ],
   "note": "部分企業功能（SCIM、稽核日誌等）為商業授權；2026 年 1 月被 ClickHouse 收購，官方表示核心維持 MIT。"
  },
  {
   "id": "phoenix",
   "name": "Arize Phoenix",
   "layer": "govern",
   "role": "追蹤 Agent 每次呼叫了哪些工具、花多久，作為稽核依據。",
   "desc": "開源的 AI 可觀測與評測工具。",
   "url": "https://phoenix.arize.com/",
   "docs": "https://arize.com/docs/phoenix",
   "github": "https://github.com/Arize-ai/phoenix",
   "license": "Elastic License 2.0（主倉庫）",
   "origin": "Arize AI, Inc.（美國）",
   "difficulty": 2,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "Langfuse"
   ],
   "note": "主倉庫授權為 ELv2（部分用戶端套件另有授權），非 OSI 開源；自用免費，但不得把它當託管服務轉售。"
  },
  {
   "id": "promptfoo",
   "name": "promptfoo",
   "layer": "govern",
   "role": "用固定測試題與標準答案評測問答與 Agent，上線前先過關。",
   "desc": "開源的 LLM 評測與紅隊測試命令列工具。",
   "url": "https://www.promptfoo.dev/",
   "docs": "https://www.promptfoo.dev/docs/intro/",
   "github": "https://github.com/promptfoo/promptfoo",
   "license": "MIT",
   "origin": "Promptfoo, Inc.（美國）",
   "difficulty": 2,
   "core": false,
   "steps": [
    12
   ],
   "alt": [
    "Arize Phoenix",
    "Ragas"
   ],
   "note": ""
  }
 ],
 "excluded": [
  {
   "name": "Dify",
   "reason": "開發公司 LangGenius 總部在中國（蘇州／深圳），主要團隊在中國。",
   "instead": "n8n＋LangGraph／Pydantic AI"
  },
  {
   "name": "RAGFlow",
   "reason": "由中國公司 InfiniFlow（無問芯穹）開發。",
   "instead": "Docling＋pgvector＋Neo4j GraphRAG"
  },
  {
   "name": "FastGPT",
   "reason": "由中國公司 labring（環界雲計算）開發。",
   "instead": "Open WebUI＋Pydantic AI"
  },
  {
   "name": "MaxKB",
   "reason": "由中國公司飛致雲（FIT2CLOUD）開發。",
   "instead": "Open WebUI＋pgvector"
  },
  {
   "name": "Coze（扣子）",
   "reason": "字節跳動（中國）產品。",
   "instead": "n8n＋MCP"
  },
  {
   "name": "Milvus",
   "reason": "由中國公司 Zilliz（創辦團隊與主要研發在中國）主導。",
   "instead": "pgvector／Qdrant"
  },
  {
   "name": "MinerU",
   "reason": "由上海人工智慧實驗室（中國）開發。",
   "instead": "Docling"
  },
  {
   "name": "Qwen（通義千問）",
   "reason": "阿里雲（中國）開發的模型系列。",
   "instead": "Gemma、Llama、Mistral、Granite、TAIDE"
  },
  {
   "name": "DeepSeek",
   "reason": "深度求索（中國）開發。",
   "instead": "gpt-oss、Gemma"
  },
  {
   "name": "GLM／智譜",
   "reason": "北京智譜（中國）開發。",
   "instead": "Mistral、Granite"
  },
  {
   "name": "Kimi／Moonshot",
   "reason": "月之暗面（中國）開發。",
   "instead": "gpt-oss、Llama"
  },
  {
   "name": "Yi（零一萬物）",
   "reason": "零一萬物（中國）開發。",
   "instead": "Llama、Gemma"
  },
  {
   "name": "Baichuan（百川）",
   "reason": "百川智能（中國）開發。",
   "instead": "TAIDE、Breeze"
  },
  {
   "name": "OceanBase",
   "reason": "螞蟻集團（中國）開發。",
   "instead": "PostgreSQL"
  },
  {
   "name": "TiDB",
   "reason": "PingCAP 研發團隊與創辦人在中國。",
   "instead": "PostgreSQL"
  },
  {
   "name": "Apache Doris",
   "reason": "主要貢獻者與商業公司 SelectDB 在中國。",
   "instead": "DuckDB／PostgreSQL"
  }
 ]
};
