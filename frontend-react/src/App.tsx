import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import './App.css'; // Pure CSS reference, no hardcoded tailwind junk

const API_BASE = 'http://localhost:8000/api/articles';

const fetchArticles = async () => {
  const { data } = await axios.get(API_BASE);
  return data;
};

export default function App() {
  const { data: articles, isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: fetchArticles,
    refetchInterval: 3000,
  });

  if (isLoading) return <div className="dashboard-container">Loading...</div>;

  return (
    <main className="dashboard-container">
      <header className="header-section">
        <h1 className="main-title">Content Optimizer</h1>
        <p className="sub-title">Modernizing archives with Gemini 2.0 AI</p>
      </header>

      <div className="articles-wrapper">
        {articles?.map((art: any) => (
          <section key={art.id} className="article-card">
            <div className="card-header">
              <h2 className="card-title">{art.title}</h2>
            </div>
            
            <div className="content-grid">
              {/* Left Column: Original */}
              <article className="pane border-right">
                <span className="pane-label label-original">Original Draft</span>
                <div className="text-body">{art.original_content}</div>
              </article>

              {/* Right Column: AI Result */}
              <article className="pane bg-soft-green">
                <span className="pane-label label-enhanced">AI Optimized</span>
                {art.status === 'updated' ? (
                  <div className="text-body">{art.updated_content}</div>
                ) : (
                  <div className="processing-state">
                    Analyzing competitors and rewriting...
                  </div>
                )}
              </article>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}