import { createSignal, createMemo, onMount, For, Show } from 'solid-js';
import ArticleCard from '../components/ArticleCard.jsx';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { articleApi, categoryApi } from '../services/api.js';

export default function Articles() {
  const [searchQuery, setSearchQuery] = createSignal('');
  const [selectedCategory, setSelectedCategory] = createSignal('all');
  const [categories, setCategories] = createSignal([{ id: 'all', name: '全部' }]);
  const [allArticles, setAllArticles] = createSignal([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal(null);
  const [currentPage, setCurrentPage] = createSignal(1);
  const pageSize = 9;

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [articlesData, categoriesData] = await Promise.all([
        articleApi.getArticles(),
        categoryApi.getCategories()
      ]);
      setAllArticles(articlesData.data || articlesData);
      const apiCategories = categoriesData.data || categoriesData;
      setCategories([{ id: 'all', name: '全部' }, ...apiCategories]);
    } catch (err) {
      console.error('加载数据失败:', err);
      setError(err.response?.data?.message || '加载数据失败，请稍后重试');
      setAllArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = createMemo(() => {
    return allArticles().filter(article => {
      const q = searchQuery().toLowerCase();
      const matchesSearch = article.title?.toLowerCase().includes(q) ||
                           article.excerpt?.toLowerCase().includes(q);
      const matchesCategory = selectedCategory() === 'all' || article.category === selectedCategory();
      return matchesSearch && matchesCategory;
    });
  });

  const totalPages = createMemo(() => Math.ceil(filteredArticles().length / pageSize));

  const paginatedArticles = createMemo(() =>
    filteredArticles().slice((currentPage() - 1) * pageSize, currentPage() * pageSize)
  );

  const pageNumbers = createMemo(() => {
    const total = totalPages();
    const page = currentPage();
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    let start = Math.max(1, page - 2);
    let end = Math.min(total, start + 4);
    if (end - start < 4) start = Math.max(1, end - 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });

  const handleSearch = (val) => { setSearchQuery(val); setCurrentPage(1); };
  const handleCategory = (cat) => { setSelectedCategory(cat); setCurrentPage(1); };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages()) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  onMount(() => { loadData(); });

  return (
    <div class="articles-page">
      <div class="page-header">
        <div class="container">
          <h1>📚 文章列表</h1>
          <p>探索丰富的技术文章，学习最新的开发知识</p>
        </div>
      </div>

      <div class="container">
        {/* 搜索和筛选 */}
        <div class="filters-section">
          <div class="search-box">
            <input
              type="text"
              placeholder="🔍 搜索文章..."
              class="search-input"
              value={searchQuery()}
              onInput={(e) => handleSearch(e.target.value)}
            />
          </div>
          <div class="categories">
            <For each={categories()}>
              {(category) => (
                <button
                  class={`category-btn${selectedCategory() === (category.id === 'all' ? 'all' : category.name) ? ' active' : ''}`}
                  onClick={() => handleCategory(category.id === 'all' ? 'all' : category.name)}
                >
                  {category.name}
                </button>
              )}
            </For>
          </div>
        </div>

        {/* 文章网格 */}
        <Show when={loading()}>
          <Loading message="加载文章列表中..." size="large" />
        </Show>
        <Show when={!loading() && error()}>
          <ErrorMessage message={error()} onRetry={loadData} />
        </Show>
        <Show when={!loading() && !error()}>
          <div class="results-info">
            <p>找到 <strong>{filteredArticles().length}</strong> 篇文章
              <Show when={totalPages() > 1}>
                ，第 <strong>{currentPage()}</strong> / <strong>{totalPages()}</strong> 页
              </Show>
            </p>
          </div>
          <Show when={paginatedArticles().length > 0}>
            <div class="articles-grid">
              <For each={paginatedArticles()}>
                {(article) => <ArticleCard article={article} />}
              </For>
            </div>
          </Show>
          <Show when={paginatedArticles().length === 0}>
            <div class="no-results">
              <div class="no-results-icon">🔍</div>
              <h3>没有找到相关文章</h3>
              <p>尝试调整搜索条件或选择其他分类</p>
            </div>
          </Show>
        </Show>

        {/* 分页 */}
        <Show when={!loading() && !error() && totalPages() > 1}>
          <div class="pagination">
            <button class="page-btn" disabled={currentPage() === 1} onClick={() => goToPage(currentPage() - 1)}>
              ← 上一页
            </button>
            <div class="page-numbers">
              <For each={pageNumbers()}>
                {(page) => (
                  <button
                    class={`page-number${page === currentPage() ? ' active' : ''}`}
                    onClick={() => goToPage(page)}
                  >
                    {page}
                  </button>
                )}
              </For>
            </div>
            <button class="page-btn" disabled={currentPage() === totalPages()} onClick={() => goToPage(currentPage() + 1)}>
              下一页 →
            </button>
          </div>
        </Show>
      </div>

      <style>{`
        .articles-page { min-height: calc(100vh - 80px); padding-bottom: 4rem; }
        .page-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 4rem 0;
          text-align: center;
          margin-bottom: 3rem;
        }
        .page-header h1 { font-size: 3rem; margin-bottom: 0.5rem; }
        .page-header p { font-size: 1.2rem; opacity: 0.95; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 1.5rem; }
        .filters-section { margin-bottom: 2rem; }
        .search-box { margin-bottom: 1.5rem; }
        .search-input {
          width: 100%;
          padding: 1rem 1.5rem;
          font-size: 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          transition: all 0.3s ease;
          font-family: inherit;
        }
        .search-input:focus { outline: none; border-color: #667eea; box-shadow: 0 0 0 3px rgba(102,126,234,0.1); }
        .categories { display: flex; gap: 1rem; flex-wrap: wrap; }
        .category-btn {
          padding: 0.6rem 1.2rem;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.95rem;
          font-weight: 500;
          transition: all 0.3s ease;
          color: #4a5568;
        }
        .category-btn:hover { border-color: #667eea; color: #667eea; }
        .category-btn.active { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-color: transparent; color: white; }
        .results-info { margin-bottom: 1.5rem; color: #718096; }
        .results-info strong { color: #667eea; }
        .articles-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 2rem; margin-bottom: 3rem; }
        .no-results { text-align: center; padding: 4rem 2rem; color: #718096; }
        .no-results-icon { font-size: 4rem; margin-bottom: 1rem; opacity: 0.5; }
        .no-results h3 { font-size: 1.5rem; margin-bottom: 0.5rem; color: #2d3748; }
        .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 3rem; }
        .page-btn {
          padding: 0.6rem 1.2rem;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        .page-btn:hover:not(:disabled) { border-color: #667eea; color: #667eea; }
        .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .page-numbers { display: flex; gap: 0.5rem; }
        .page-number {
          width: 40px;
          height: 40px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        .page-number:hover { border-color: #667eea; color: #667eea; }
        .page-number.active { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-color: transparent; color: white; }
        @media (max-width: 768px) {
          .page-header h1 { font-size: 2rem; }
          .page-header p { font-size: 1rem; }
          .articles-grid { grid-template-columns: 1fr; }
          .categories { gap: 0.5rem; }
          .category-btn { font-size: 0.85rem; padding: 0.5rem 1rem; }
          .pagination { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
}
