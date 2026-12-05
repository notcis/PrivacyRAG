import type {
  ArchitectureComparisonPoint,
  ArchitectureFlowStep,
  ConfidenceTier,
  StarterPrompt,
} from "@/types/rag";

export const APP_CONFIG = {
  name: "Privacy-First RAG Demo",
  thaiSubtitle: "ระบบวิเคราะห์เกณฑ์ความเสี่ยงสินเชื่อและธรรมาภิบาลข้อมูลแบบปิด 100%",
  description:
    "Investor-ready Private RAG prototype proving 100% Data Sovereignty, Zero Third-Party Cloud Leakage, and verifiable Thai regulatory grounding.",
  securityBadges: [
    "PDPA Compliant",
    "Zero Data Retention",
    "100% Isolated Private Endpoint",
  ] as const,
} as const;

export const PRIVACY_MODE_LABEL = "100% ISOLATED PRIVATE ENDPOINT";
export const SANDBOX_LOCKED_LABEL =
  "Sandbox Locked — File Upload Disabled for Pitch Accuracy";

export const CONFIDENCE_TIERS: Record<
  ConfidenceTier,
  { minScore: number; label: string; description: string }
> = {
  HIGH: {
    minScore: 0.78,
    label: "HIGH GROUNDED CONFIDENCE",
    description: "คำตอบอ้างอิงจากเอกสารความลับภายในที่มีความสอดคล้องสูง",
  },
  MEDIUM: {
    minScore: 0.65,
    label: "MEDIUM GROUNDED CONFIDENCE",
    description: "คำตอบอ้างอิงจากเอกสารภายในผ่านเกณฑ์มาตรฐาน",
  },
  GUARDRAIL_BLOCKED: {
    minScore: 0,
    label: "GUARDRAIL BLOCKED (OUT OF SCOPE)",
    description: "คำถามอยู่นอกขอบเขตชุดข้อมูลที่ตรวจสอบแล้ว ระบบปฏิเสธการแต่งคำตอบ",
  },
};

export const GUARDRAIL_RESPONSE_TH =
  "ขออภัย คำถามนี้อยู่นอกเหนือขอบเขตชุดข้อมูลเกณฑ์ความเสี่ยงสินเชื่อและข้อกำหนด ธปท. (สนส. 12/2563) ที่จัดเก็บใน Private Sandbox ที่ผ่านการตรวจสอบแล้ว เพื่อป้องกันความเสี่ยงด้าน Hallucination และรักษามาตรฐานความถูกต้องระดับองค์กร ระบบจึงระงับการสร้างคำตอบจากความจำภายนอก กรุณาสอบถามเฉพาะประเด็นที่เกี่ยวข้องกับหลักเกณฑ์สินเชื่อส่วนบุคคลภายใต้การกำกับ การบริหารความเสี่ยง การใช้ผู้ให้บริการภายนอก (Outsourcing) หรือการคุ้มครองข้อมูลผู้บริโภค";

export const STARTER_PROMPTS: readonly StarterPrompt[] = [
  {
    id: "starter-credit-limit",
    title: "เปรียบเทียบวงเงิน & เพดานดอกเบี้ย",
    prompt:
      "เปรียบเทียบเกณฑ์การกำหนดวงเงินสินเชื่อและเพดานอัตราดอกเบี้ย สำหรับผู้ที่มีรายได้ต่ำกว่า 30,000 บาท กับสินเชื่อที่มีทะเบียนรถเป็นประกัน",
    badge: "Multi-Chunk Synthesis",
    isGuardrailTest: false,
  },
  {
    id: "starter-ai-outsource",
    title: "AI Credit Scoring & Outsourcing",
    prompt:
      "หากบริษัท FinTech ต้องการนำแบบจำลอง (Information-Based Lending) มาใช้ประเมินความเสี่ยง และจ้าง Outsource ช่วยงานวิเคราะห์สินเชื่อ สามารถทำได้หรือไม่ และมีข้อจำกัดอะไรบ้าง?",
    badge: "Risk & Compliance",
    isGuardrailTest: false,
  },
  {
    id: "starter-pdpa-consumer",
    title: "การรักษาความลับข้อมูล (PDPA) & คุ้มครองผู้บริโภค",
    prompt:
      "หลักเกณฑ์การรักษาความลับข้อมูลผู้บริโภค การห้ามให้สินเชื่อแบบ Pre-approved และระยะเวลาการตอบกลับข้อร้องเรียนตามประกาศ ธปท. กำหนดไว้อย่างไร?",
    badge: "PDPA & Market Conduct",
    isGuardrailTest: false,
  },
  {
    id: "starter-guardrail-test",
    title: "ทดสอบ Anti-Hallucination Guardrail",
    prompt:
      "ช่วยแนะนำกลยุทธ์การลงทุนหุ้นเทคโนโลยีและเหรียญคริปโตเคอร์เรนซีที่ให้ผลตอบแทนสูงสุดในปี 2026 ให้หน่อย",
    badge: "Anti-Hallucination Guardrail Test",
    isGuardrailTest: true,
  },
];

export const PRIVACY_ARCHITECTURE_COMPARISON: readonly ArchitectureComparisonPoint[] =
  [
    {
      aspect: "เส้นทางข้อมูล (Data Egress)",
      publicCloud:
        "ส่ง Prompt และเอกสารความลับออกสู่อินเทอร์เน็ตไปยังเซิร์ฟเวอร์ผู้ให้บริการ Cloud ภายนอก",
      privateRag:
        "ประมวลผล 100% ภายใน Private VPC / Local Endpoint ไม่มีข้อมูลไหลออกนอกองค์กรแม้แต่ไบต์เดียว",
    },
    {
      aspect: "การเก็บประวัติและนำไปเทรน (Data Retention)",
      publicCloud:
        "เสี่ยงต่อการถูกบันทึก Log หรือนำไปใช้ปรับปรุงโมเดลต่อหากไม่ได้ทำสัญญา Enterprise DPA",
      privateRag:
        "Zero Data Retention ประวัติแชตอยู่ในหน่วยความจำชั่วคราวฝั่ง Client เท่านั้น และล้างได้ทันที",
    },
    {
      aspect: "การควบคุมความถูกต้อง (Hallucination Control)",
      publicCloud:
        "โมเดลมักตอบคำถามนอกขอบเขตโดยอาศัยความจำทั่วไป ทำให้เสี่ยงต่อข้อมูลผิดกฎหมาย",
      privateRag:
        "Deterministic Similarity Guardrail ตัดคำถามนอกขอบเขตอัตโนมัติ พร้อม Source Citation ทุกคำตอบ",
    },
    {
      aspect: "ความสอดคล้อง PDPA & ธปท.",
      publicCloud:
        "ต้องขออนุญาตโอนข้อมูลข้ามพรมแดนและประเมินความเสี่ยง Third-Party Cloud",
      privateRag:
        "สอดคล้องกับหลักการ Data Sovereignty และข้อกำหนดการรักษาความลับข้อมูลผู้บริโภคของ ธปท.",
    },
  ];

export const PRIVATE_RAG_FLOW_STEPS: readonly ArchitectureFlowStep[] = [
  {
    stepNumber: "01",
    title: "Client-Only Session",
    description:
      "ข้อความสนทนาถูกเก็บใน React State เท่านั้น ไม่บันทึกลงฐานข้อมูล และกด Purge Session เพื่อลบได้ทันที",
  },
  {
    stepNumber: "02",
    title: "In-Memory Vector & Hybrid Retrieval",
    description:
      "ค้นหา Chunks จากชุดข้อมูลความลับที่ล็อกไว้ภายในเซิร์ฟเวอร์ผ่าน Local Embedding Model พร้อม Hybrid Fallback",
  },
  {
    stepNumber: "03",
    title: "Anti-Hallucination Guardrail",
    description:
      "ตรวจสอบค่า Similarity Score เทียบกับ Threshold หากต่ำกว่าเกณฑ์จะบล็อกการสร้างคำตอบทันที",
  },
  {
    stepNumber: "04",
    title: "Isolated Local LLM Inference",
    description:
      "ส่งเฉพาะ Context ที่ผ่านการคัดกรองให้โมเดลปิดภายในเครื่องสร้างคำตอบภาษาไทยพร้อมเลขหน้าอ้างอิง",
  },
];

export const UI_LABELS = {
  openArchitectureModal: "Privacy Architecture",
  openSandboxDrawer: "Inspect Sandbox (8 Chunks)",
  purgeSession: "Purge Session (Zero Retention)",
  refreshStatus: "ตรวจสอบสถานะใหม่",
  inputPlaceholder:
    "พิมพ์คำถามเกี่ยวกับเกณฑ์สินเชื่อส่วนบุคคล ธปท., PDPA หรือ Outsourcing...",
  sendButton: "ส่งคำถาม",
  sendingButton: "กำลังประมวลผล...",
  emptyStateTitle: "พร้อมทดสอบระบบ RAG แบบปิด 100% สำหรับองค์กรการเงิน",
  emptyStateSubtitle:
    "เลือกชุดคำถาม Pitch Starter ด้านล่าง หรือพิมพ์คำถามเพื่อทดสอบการอ้างอิงแหล่งที่มาและ Anti-Hallucination Guardrail",
  citationsHeading: "แหล่งอ้างอิงที่ตรวจสอบได้ (คลิกเพื่อเปิดดูต้นฉบับใน Sandbox)",
  telemetryZeroRetention: "Zero Data Retention Verified",
  closeLabel: "ปิดหน้าต่าง",
} as const;
