/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Database, 
  CheckSquare, 
  AlertTriangle, 
  FileText, 
  UserCheck, 
  Lock, 
  Eye, 
  Server, 
  Users,
  ChevronRight,
  Download,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---

interface DataClassification {
  dataType: string;
  category: 'Personal' | 'Financial' | 'Sensitive' | 'Operational';
  sensitivity: 'Low' | 'Medium' | 'High';
  protectionRationale: string;
}

interface ComplianceRequirement {
  id: string;
  name: string;
  description: string;
  department: 'IT' | 'HR' | 'Compliance' | 'Security';
  status: 'Compliant' | 'Non-Compliant' | 'Partial';
}

interface GapAnalysis {
  gap: string;
  risk: string;
  recommendation: string;
}

// --- Constants & Mock Data ---

const INITIAL_DATA_CLASSIFICATION: DataClassification[] = [
  {
    dataType: "Customer Names & Emails",
    category: "Personal",
    sensitivity: "Medium",
    protectionRationale: "Required to prevent identity theft and unauthorized marketing communications."
  },
  {
    dataType: "Credit Card Numbers (Tokens)",
    category: "Financial",
    sensitivity: "High",
    protectionRationale: "Critical for PCI-DSS compliance; exposure leads to direct financial loss for customers."
  },
  {
    dataType: "Customer Purchase History",
    category: "Personal",
    sensitivity: "Medium",
    protectionRationale: "Reveals consumer behavior; protected under privacy laws like GDPR/CCPA."
  },
  {
    dataType: "Employee Social Security Numbers",
    category: "Sensitive",
    sensitivity: "High",
    protectionRationale: "Highly sensitive personal identifier; legal requirement for strict access control."
  },
  {
    dataType: "Inventory Levels",
    category: "Operational",
    sensitivity: "Low",
    protectionRationale: "Business-critical for supply chain but low risk if exposed publicly."
  },
  {
    dataType: "Server Access Logs",
    category: "Operational",
    sensitivity: "Medium",
    protectionRationale: "Essential for forensic analysis during security incidents."
  }
];

const COMPLIANCE_CHECKLIST: ComplianceRequirement[] = [
  { id: '1', name: "Data Encryption at Rest", description: "Ensure all sensitive databases use AES-256 encryption.", department: "IT", status: "Non-Compliant" },
  { id: '2', name: "Multi-Factor Authentication", description: "Enforce MFA for all administrative access.", department: "Security", status: "Partial" },
  { id: '3', name: "Regular Data Backups", description: "Automated daily backups with off-site storage.", department: "IT", status: "Compliant" },
  { id: '4', name: "Privacy Policy Update", description: "Annual review of external privacy notices.", department: "Compliance", status: "Compliant" },
  { id: '5', name: "Employee Security Training", description: "Mandatory quarterly phishing and data handling training.", department: "HR", status: "Non-Compliant" },
  { id: '6', name: "Access Control Reviews", description: "Monthly audit of user permissions and roles.", department: "Security", status: "Partial" },
  { id: '7', name: "Incident Response Plan", description: "Documented and tested plan for data breaches.", department: "Security", status: "Compliant" },
  { id: '8', name: "Vulnerability Scanning", description: "Weekly automated scans of public-facing assets.", department: "IT", status: "Non-Compliant" },
  { id: '9', name: "Third-Party Risk Assessment", description: "Vetting vendors who process organizational data.", department: "Compliance", status: "Partial" },
  { id: '10', name: "Log Monitoring", description: "Real-time monitoring of security-related events.", department: "Security", status: "Non-Compliant" },
];

const GAP_ANALYSIS: GapAnalysis[] = [
  {
    gap: "No data encryption",
    risk: "Data breaches lead to plain-text exposure of customer and financial records.",
    recommendation: "Implement Transparent Data Encryption (TDE) for databases and TLS 1.3 for data in transit."
  },
  {
    gap: "Weak password policies",
    risk: "High susceptibility to brute-force and credential stuffing attacks.",
    recommendation: "Enforce minimum 12 characters, complexity requirements, and mandatory MFA."
  },
  {
    gap: "No employee security training",
    risk: "Human error remains the leading cause of security incidents (phishing, social engineering).",
    recommendation: "Launch a mandatory Security Awareness Training (SAT) program for all staff."
  },
  {
    gap: "No security monitoring system",
    risk: "Delayed detection of intrusions, allowing attackers to persist in the network.",
    recommendation: "Deploy a SIEM (Security Information and Event Management) solution with 24/7 alerting."
  }
];

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const SectionHeader = ({ title, description, icon: Icon }: { title: string, description: string, icon: any }) => (
  <div className="mb-8">
    <div className="flex items-center gap-3 mb-2">
      <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
        <Icon size={24} />
      </div>
      <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
    </div>
    <p className="text-slate-500 max-w-2xl">{description}</p>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<'classification' | 'checklist' | 'gaps' | 'report' | 'usecase'>('classification');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As a Cybersecurity expert, provide a brief (2-3 sentence) strategic insight for an E-commerce organization facing these gaps: No encryption, weak passwords, no training, and no monitoring. Focus on the most critical first step.`,
      });
      setAiInsight(response.text);
    } catch (error) {
      console.error("AI Analysis failed", error);
      setAiInsight("Unable to connect to AI analysis engine. Please check your configuration.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">AI Compliance</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Analyst System</p>
          </div>
        </div>

        <nav className="flex flex-col gap-2">
          <SidebarItem 
            icon={Database} 
            label="Data Classification" 
            active={activeTab === 'classification'} 
            onClick={() => setActiveTab('classification')} 
          />
          <SidebarItem 
            icon={CheckSquare} 
            label="Compliance Checklist" 
            active={activeTab === 'checklist'} 
            onClick={() => setActiveTab('checklist')} 
          />
          <SidebarItem 
            icon={AlertTriangle} 
            label="Gap Analysis" 
            active={activeTab === 'gaps'} 
            onClick={() => setActiveTab('gaps')} 
          />
          <SidebarItem 
            icon={FileText} 
            label="Summary Report" 
            active={activeTab === 'report'} 
            onClick={() => setActiveTab('report')} 
          />
          <SidebarItem 
            icon={UserCheck} 
            label="Use Case" 
            active={activeTab === 'usecase'} 
            onClick={() => setActiveTab('usecase')} 
          />
        </nav>

        <div className="mt-auto p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
          <p className="text-xs font-bold text-indigo-600 uppercase mb-2">AI Status</p>
          <p className="text-sm text-indigo-900 mb-3">Ready to analyze organizational compliance posture.</p>
          <button 
            onClick={runAiAnalysis}
            disabled={isAnalyzing}
            className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isAnalyzing ? <RefreshCw size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            Run AI Insight
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'classification' && (
            <motion.div
              key="classification"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SectionHeader 
                icon={Database}
                title="1. Data Identification & Classification"
                description="Categorizing organizational data to apply appropriate security controls based on sensitivity and legal requirements."
              />
              
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-bottom border-slate-200">
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Data Type</th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Category</th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Sensitivity</th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Protection Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {INITIAL_DATA_CLASSIFICATION.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{item.dataType}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase ${
                            item.category === 'Personal' ? 'bg-blue-100 text-blue-700' :
                            item.category === 'Financial' ? 'bg-emerald-100 text-emerald-700' :
                            item.category === 'Sensitive' ? 'bg-amber-100 text-amber-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                              item.sensitivity === 'High' ? 'bg-red-500' :
                              item.sensitivity === 'Medium' ? 'bg-amber-500' :
                              'bg-emerald-500'
                            }`} />
                            <span className="text-sm text-slate-600">{item.sensitivity}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500 leading-relaxed">{item.protectionRationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'checklist' && (
            <motion.div
              key="checklist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SectionHeader 
                icon={CheckSquare}
                title="2. Compliance Checklist Generation"
                description="A comprehensive set of requirements derived from industry standards (ISO 27001, PCI-DSS, GDPR) tailored for E-commerce."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {COMPLIANCE_CHECKLIST.map((req) => (
                  <div key={req.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-colors group">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{req.name}</h3>
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        req.status === 'Compliant' ? 'bg-emerald-100 text-emerald-700' :
                        req.status === 'Non-Compliant' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">{req.description}</p>
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <Users size={14} />
                      <span>Owner: {req.department}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'gaps' && (
            <motion.div
              key="gaps"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SectionHeader 
                icon={AlertTriangle}
                title="3. Compliance Gap Analysis"
                description="Identifying critical weaknesses in the current security posture and mapping them to potential business risks."
              />

              {aiInsight && (
                <div className="mb-8 p-6 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Shield size={120} />
                  </div>
                  <h4 className="text-indigo-100 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                    <RefreshCw size={14} /> AI Strategic Insight
                  </h4>
                  <p className="text-lg font-medium leading-relaxed relative z-10 italic">"{aiInsight}"</p>
                </div>
              )}

              <div className="space-y-6">
                {GAP_ANALYSIS.map((item, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col md:flex-row">
                    <div className="md:w-1/3 bg-slate-50 p-6 border-b md:border-b-0 md:border-r border-slate-200">
                      <div className="flex items-center gap-2 text-red-600 mb-2">
                        <XCircle size={18} />
                        <span className="font-bold uppercase text-xs tracking-wider">Identified Gap</span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">{item.gap}</h3>
                    </div>
                    <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Associated Risk</h4>
                        <p className="text-slate-600 text-sm leading-relaxed">{item.risk}</p>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-indigo-600 uppercase mb-2">Corrective Action</h4>
                        <p className="text-slate-900 text-sm font-medium leading-relaxed">{item.recommendation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'report' && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="flex justify-between items-start mb-8">
                <SectionHeader 
                  icon={FileText}
                  title="4. Compliance Summary Report"
                  description="Executive summary of the organization's compliance status and strategic roadmap."
                />
                <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors">
                  <Download size={16} />
                  Export PDF
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="text-xl font-bold mb-6">Executive Overview</h3>
                    <div className="space-y-4 text-slate-600 leading-relaxed">
                      <p>
                        The compliance posture of the E-commerce organization is currently rated as <strong>Critical Risk</strong>. 
                        While basic operational data is tracked, the absence of fundamental security controls like encryption 
                        and active monitoring creates significant legal and financial exposure.
                      </p>
                      <p>
                        Major gaps identified include the lack of data protection for sensitive customer information and 
                        insufficient security awareness among staff. Immediate remediation is required to align with 
                        PCI-DSS and local data privacy regulations.
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="text-xl font-bold mb-6">Strategic Recommendations</h3>
                    <ul className="space-y-4">
                      {[
                        "Prioritize Database Encryption for all PII and Financial data.",
                        "Implement a centralized SIEM for real-time threat detection.",
                        "Enforce MFA across all corporate and administrative accounts.",
                        "Establish a formal Compliance Management Framework."
                      ].map((rec, i) => (
                        <li key={i} className="flex gap-4 items-start">
                          <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                            {i + 1}
                          </div>
                          <span className="text-slate-700 font-medium">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-center">
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Overall Compliance Status</h4>
                    <div className="relative inline-flex items-center justify-center mb-4">
                      <svg className="w-32 h-32">
                        <circle className="text-slate-100" strokeWidth="8" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" />
                        <circle className="text-red-500" strokeWidth="8" strokeDasharray={364.4} strokeDashoffset={364.4 * 0.65} strokeLinecap="round" stroke="currentColor" fill="transparent" r="58" cx="64" cy="64" />
                      </svg>
                      <span className="absolute text-2xl font-bold text-slate-900">35%</span>
                    </div>
                    <p className="text-sm font-bold text-red-600 uppercase">Action Required</p>
                  </div>

                  <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                    <h4 className="text-xs font-bold text-red-600 uppercase mb-2">Risk Level</h4>
                    <p className="text-3xl font-black text-red-700 mb-1 tracking-tight">HIGH</p>
                    <p className="text-sm text-red-600/80 leading-snug">Significant threat to business continuity and data integrity.</p>
                  </div>

                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Departmental Readiness</h4>
                    <div className="space-y-4">
                      {[
                        { label: 'IT', val: 40 },
                        { label: 'Security', val: 20 },
                        { label: 'Compliance', val: 55 },
                        { label: 'HR', val: 30 }
                      ].map((dept) => (
                        <div key={dept.label}>
                          <div className="flex justify-between text-xs font-bold mb-1">
                            <span>{dept.label}</span>
                            <span>{dept.val}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-600" style={{ width: `${dept.val}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'usecase' && (
            <motion.div
              key="usecase"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <SectionHeader 
                icon={UserCheck}
                title="5. Use Case: Customer Data Protection"
                description="A detailed scenario illustrating how security measures protect personal information during a standard transaction."
              />

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Scenario: Secure Checkout & Data Storage</h3>
                  <p className="text-slate-500">Protecting PII and Financial data in an E-commerce environment.</p>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <div>
                      <h4 className="flex items-center gap-2 text-indigo-600 font-bold uppercase text-xs tracking-widest mb-4">
                        <Users size={16} /> Primary Actors
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {['Customer', 'E-commerce Platform', 'Payment Gateway', 'Database Administrator'].map(actor => (
                          <span key={actor} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium border border-indigo-100">
                            {actor}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-2 text-indigo-600 font-bold uppercase text-xs tracking-widest mb-4">
                        <Lock size={16} /> Security Measures Used
                      </h4>
                      <ul className="space-y-3">
                        {[
                          { label: "TLS 1.3 Encryption", desc: "Secures data in transit between browser and server." },
                          { label: "Tokenization", desc: "Replaces sensitive card data with non-sensitive tokens." },
                          { label: "AES-256 at Rest", desc: "Encrypts stored customer profiles in the database." },
                          { label: "RBAC", desc: "Role-Based Access Control limits staff access to data." }
                        ].map((m, i) => (
                          <li key={i} className="flex gap-3">
                            <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-bold text-slate-900">{m.label}</p>
                              <p className="text-xs text-slate-500">{m.desc}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div>
                      <h4 className="flex items-center gap-2 text-indigo-600 font-bold uppercase text-xs tracking-widest mb-4">
                        <Server size={16} /> System Workflow
                      </h4>
                      <div className="space-y-4 relative">
                        <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-slate-100" />
                        {[
                          "Customer enters personal and payment details on checkout page.",
                          "Data is encrypted via TLS and sent to the secure application server.",
                          "Payment details are tokenized via a PCI-compliant gateway.",
                          "Personal data is stored in an encrypted database shard.",
                          "Access logs are generated and sent to the monitoring system."
                        ].map((step, i) => (
                          <div key={i} className="flex gap-4 relative z-10">
                            <div className="w-6 h-6 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center flex-shrink-0 text-[10px] font-bold text-indigo-600">
                              {i + 1}
                            </div>
                            <p className="text-sm text-slate-600 pt-0.5">{step}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <h4 className="text-xs font-bold text-emerald-600 uppercase mb-2">Expected Outcome</h4>
                      <p className="text-emerald-900 text-sm font-medium leading-relaxed">
                        Successful transaction completion with zero exposure of plain-text sensitive data, 
                        full audit trail for compliance, and customer trust maintained through visible security indicators.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
