import { useEffect, useState } from 'react';
import Chatbot from '../components/Chatbot';
import { fetchKnowledgeStatus } from '../services/api';

export default function AIChat() {
  const [kbStatus, setKbStatus] = useState(null);

  useEffect(() => {
    fetchKnowledgeStatus()
      .then(setKbStatus)
      .catch(() => setKbStatus(null));
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-caramel">
            Retrieval-Augmented Generation
          </span>
          <h1 className="mt-1 font-display text-4xl font-bold text-choco-dark">
            CraveCart AI Assistant
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Powered by a structured CraveCart knowledge base, semantic vector retrieval, and source-grounded responses. It never fabricates prices, ingredients, or policies.
          </p>
        </div>

        {kbStatus && (
          <div className="rounded-2xl border border-borderSoft bg-white px-4 py-2.5 text-xs text-choco-mid">
            <strong>{kbStatus.chunksIndexed}</strong> chunks indexed &bull;{' '}
            <span>{kbStatus.vectorStore}</span>
          </div>
        )}
      </div>

      <Chatbot mode="embedded" />
    </div>
  );
}
