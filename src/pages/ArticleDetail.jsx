import { createSignal, onMount, For, Show, Switch, Match } from 'solid-js';
import { A, useParams } from '@solidjs/router';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { articleApi, commentApi, followApi, likeApi, bookmarkApi } from '../services/api.js';

export default function ArticleDetail() {
  const params = useParams();
  const [article, setArticle] = createSignal(null);
  const [relatedArticles, setRelatedArticles] = createSignal([]);
  const [comments, setComments] = createSignal([]);
  const [comment, setComment] = createSignal('');
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal(null);
  const [submitting, setSubmitting] = createSignal(false);
  const [following, setFollowing] = createSignal(false);
  const [followLoading, setFollowLoading] = createSignal(false);
  const [followCount, setFollowCount] = createSignal(0);
  const [liked, setLiked] = createSignal(false);
  const [likeLoading, setLikeLoading] = createSignal(false);
  const [likeCount, setLikeCount] = createSignal(0);
  const [bookmarked, setBookmarked] = createSignal(false);
  const [bookmarkLoading, setBookmarkLoading] = createSignal(false);
  const [bookmarkCount, setBookmarkCount] = createSignal(0);

  const loadArticle = async () => {
    setLoading(true);
    setError(null);
    try {
      const articleId = params.id;
      const [articleData, commentsData] = await Promise.all([
        articleApi.getArticleById(articleId),
        commentApi.getComments(articleId).catch(() => ({ data: [] }))
      ]);
      const art = articleData.data || articleData;
      setArticle(art);
      setComments(commentsData.data || commentsData);
      if (art) {
        const authorId = art.authorId || art.author;
        followApi.getFollowStatus(authorId)
          .then(res => { setFollowing(res.isFollowing ?? false); setFollowCount(res.followCount ?? 0); })
          .catch(() => {});
        likeApi.getLikeStatus(articleId)
          .then(res => { setLiked(res.isLiked ?? false); setLikeCount(res.likeCount ?? 0); })
          .catch(() => {});
        bookmarkApi.getBookmarkStatus(articleId)
          .then(res => { setBookmarked(res.isBookmarked ?? false); setBookmarkCount(res.bookmarkCount ?? 0); })
          .catch(() => {});
        if (art.categoryId) {
          articleApi.getArticles({ category: art.categoryId, limit: 3, exclude: articleId })
            .then(res => setRelatedArticles(res.data || res))
            .catch(() => {});
        }
      }
    } catch (err) {
      console.error('加载文章失败:', err);
      setError(err.response?.data?.message || '加载文章失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    const art = article();
    const authorId = art.authorId || art.author;
    setFollowLoading(true);
    try {
      if (following()) {
        const res = await followApi.unfollowAuthor(authorId);
        setFollowing(false); setFollowCount(res.followCount ?? followCount());
      } else {
        const res = await followApi.followAuthor(authorId);
        setFollowing(true); setFollowCount(res.followCount ?? followCount());
      }
    } catch (err) { alert(err.response?.data?.message || '操作失败，请稍后重试'); }
    finally { setFollowLoading(false); }
  };

  const handleLike = async () => {
    setLikeLoading(true);
    try {
      if (liked()) {
        const res = await likeApi.unlikeArticle(params.id);
        setLiked(false); setLikeCount(res.likeCount ?? likeCount());
      } else {
        const res = await likeApi.likeArticle(params.id);
        setLiked(true); setLikeCount(res.likeCount ?? likeCount());
      }
    } catch (err) { alert(err.response?.data?.message || '操作失败，请稍后重试'); }
    finally { setLikeLoading(false); }
  };

  const handleBookmark = async () => {
    setBookmarkLoading(true);
    try {
      if (bookmarked()) {
        const res = await bookmarkApi.unbookmarkArticle(params.id);
        setBookmarked(false); setBookmarkCount(res.bookmarkCount ?? bookmarkCount());
      } else {
        const res = await bookmarkApi.bookmarkArticle(params.id);
        setBookmarked(true); setBookmarkCount(res.bookmarkCount ?? bookmarkCount());
      }
    } catch (err) { alert(err.response?.data?.message || '操作失败，请稍后重试'); }
    finally { setBookmarkLoading(false); }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!comment().trim()) { alert('请输入评论内容'); return; }
    setSubmitting(true);
    try {
      const newComment = await commentApi.createComment(params.id, {
        content: comment(), author: '匿名用户',
        date: new Date().toISOString().split('T')[0]
      });
      setComments([newComment.data || newComment, ...comments()]);
      setComment('');
      alert('评论发表成功！');
    } catch (err) { alert(err.response?.data?.message || '发表评论失败，请稍后重试'); }
    finally { setSubmitting(false); }
  };

  onMount(() => { loadArticle(); });

  return (
    <div class="article-detail-wrapper">
      <Switch>
        <Match when={loading()}>
          <div class="article-detail"><Loading message="加载文章中..." size="large" /></div>
        </Match>
        <Match when={error()}>
          <div class="article-detail"><ErrorMessage message={error()} onRetry={loadArticle} /></div>
        </Match>
        <Match when={article()}>
          <article class="article-detail">
            {/* 文章头部 */}
            <div class="article-header">
              <div class="container">
                <div class="breadcrumb">
                  <A href="/">首页</A><span>›</span>
                  <A href="/articles">文章列表</A><span>›</span>
                  <span>{article().title || '文章详情'}</span>
                </div>
                <h1 class="article-title">{article().title}</h1>
                <div class="article-meta">
                  <span class="meta-item">✍️ {article().author}</span>
                  <span class="meta-item">📅 {article().date}</span>
                  <span class="meta-item">👁️ {article().views}</span>
                  <Show when={article().readTime}>
                    <span class="meta-item">⏱️ {article().readTime}</span>
                  </Show>
                  <span class="category-badge">{article().category}</span>
                </div>
              </div>
            </div>

            <Show when={article().image}>
              <div class="article-cover">
                <img src={article().image} alt={article().title} />
              </div>
            </Show>

            <div class="container">
              <div class="article-layout">
                <div class="article-main">
                  <div class="article-content" innerHTML={article().content}></div>

                  <div class="article-tags">
                    <For each={article().tags || []}>
                      {(tag) => <span class="tag">#{tag}</span>}
                    </For>
                  </div>

                  <div class="article-actions">
                    <button
                      class={`action-btn like-btn${liked() ? ' liked' : ''}`}
                      disabled={likeLoading()} onClick={handleLike}
                    >
                      {likeLoading() ? '处理中...' : `${liked() ? '❤️' : '🤍'} 点赞${likeCount() > 0 ? ` (${likeCount()})` : ''}`}
                    </button>
                    <button class="action-btn share-btn">🔗 分享</button>
                    <button
                      class={`action-btn bookmark-btn${bookmarked() ? ' bookmarked' : ''}`}
                      disabled={bookmarkLoading()} onClick={handleBookmark}
                    >
                      {bookmarkLoading() ? '处理中...' : `🔖 ${bookmarked() ? '已收藏' : '收藏'}${bookmarkCount() > 0 ? ` (${bookmarkCount()})` : ''}`}
                    </button>
                  </div>

                  <div class="comments-section">
                    <h2>💬 评论 ({comments().length})</h2>
                    <form class="comment-form" onSubmit={handleSubmitComment}>
                      <textarea
                        value={comment()} onInput={(e) => setComment(e.target.value)}
                        placeholder="写下你的评论..." rows="4" disabled={submitting()}
                      ></textarea>
                      <button type="submit" class="submit-btn" disabled={submitting()}>
                        {submitting() ? '提交中...' : '发表评论'}
                      </button>
                    </form>
                    <div class="comments-list">
                      <Show when={comments().length > 0} fallback={<p class="no-comments">暂无评论，快来发表第一条评论吧！</p>}>
                        <For each={comments()}>
                          {(c) => (
                            <div class="comment">
                              <div class="comment-avatar">👤</div>
                              <div class="comment-content">
                                <div class="comment-header">
                                  <strong>{c.author}</strong>
                                  <span class="comment-date">{c.date}</span>
                                </div>
                                <p>{c.content}</p>
                              </div>
                            </div>
                          )}
                        </For>
                      </Show>
                    </div>
                  </div>
                </div>

                <aside class="article-sidebar">
                  <div class="sidebar-card author-card">
                    <div class="author-avatar">👨‍💻</div>
                    <h3>{article().author}</h3>
                    <p>全栈开发工程师，热爱技术分享</p>
                    <button
                      class={`follow-btn${following() ? ' following' : ''}`}
                      disabled={followLoading()} onClick={handleFollow}
                    >
                      {followLoading() ? '处理中...' : following()
                        ? `✓ 已关注${followCount() > 0 ? ` (${followCount()})` : ''}`
                        : `+ 关注${followCount() > 0 ? ` (${followCount()})` : ''}`}
                    </button>
                  </div>

                  <div class="sidebar-card">
                    <h3>📖 相关文章</h3>
                    <ul class="related-list">
                      <For each={relatedArticles()}>
                        {(related) => (
                          <li>
                            <A href={`/article/${related.id}`}>
                              {related.title}
                              <span class="views">👁️ {related.views}</span>
                            </A>
                          </li>
                        )}
                      </For>
                    </ul>
                  </div>

                  <div class="sidebar-card toc-card">
                    <h3>📑 目录</h3>
                    <ul class="toc">
                      <li><a href="#intro">介绍</a></li>
                      <li><a href="#concepts">核心概念</a></li>
                      <li><a href="#practices">最佳实践</a></li>
                      <li><a href="#summary">总结</a></li>
                    </ul>
                  </div>
                </aside>
              </div>
            </div>
          </article>
        </Match>
      </Switch>

      <style>{`
        .article-detail { min-height: calc(100vh - 80px); padding-bottom: 4rem; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 1.5rem; }
        .article-header { padding: 2rem 0; }
        .breadcrumb { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem; font-size: 0.9rem; color: #718096; }
        .breadcrumb a { color: #667eea; text-decoration: none; transition: color 0.3s ease; }
        .breadcrumb a:hover { color: #764ba2; }
        .article-title { font-size: 2.5rem; color: #2d3748; margin-bottom: 1rem; line-height: 1.3; }
        .article-meta { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; }
        .meta-item { color: #718096; font-size: 0.95rem; }
        .category-badge { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 0.4rem 0.8rem; border-radius: 20px; font-size: 0.85rem; font-weight: 500; }
        .article-cover { margin-bottom: 3rem; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.15); }
        .article-cover img { width: 100%; height: 400px; object-fit: cover; }
        .article-layout { display: grid; grid-template-columns: 1fr 300px; gap: 3rem; }
        .article-main { min-width: 0; }
        .article-content { font-size: 1.1rem; line-height: 1.8; color: #2d3748; }
        .article-tags { display: flex; flex-wrap: wrap; gap: 0.8rem; margin: 2rem 0; padding-top: 2rem; border-top: 2px solid #e2e8f0; }
        .tag { background: #f7fafc; color: #667eea; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem; font-weight: 500; }
        .article-actions { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 3rem; }
        .action-btn { padding: 0.8rem 1.5rem; border: 2px solid #e2e8f0; background: white; border-radius: 8px; cursor: pointer; font-size: 1rem; font-weight: 500; transition: all 0.3s ease; }
        .action-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .like-btn:hover, .like-btn.liked { border-color: #ff6b6b; color: #ff6b6b; }
        .like-btn.liked { background: #fff5f5; }
        .share-btn:hover { border-color: #667eea; color: #667eea; }
        .bookmark-btn:hover, .bookmark-btn.bookmarked { border-color: #f59e0b; color: #f59e0b; }
        .bookmark-btn.bookmarked { background: #fffbeb; }
        .action-btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
        .comments-section { margin-top: 3rem; padding-top: 3rem; border-top: 2px solid #e2e8f0; }
        .comments-section h2 { margin-bottom: 1.5rem; color: #2d3748; }
        .comment-form { margin-bottom: 2rem; }
        .comment-form textarea { width: 100%; padding: 1rem; border: 2px solid #e2e8f0; border-radius: 8px; font-size: 1rem; font-family: inherit; resize: vertical; margin-bottom: 1rem; }
        .comment-form textarea:focus { outline: none; border-color: #667eea; }
        .submit-btn { padding: 0.8rem 2rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; }
        .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
        .comments-list { display: flex; flex-direction: column; gap: 1.5rem; }
        .comment { display: flex; gap: 1rem; padding: 1rem; background: #f7fafc; border-radius: 8px; }
        .comment-avatar { font-size: 2rem; }
        .comment-content { flex: 1; }
        .comment-header { display: flex; justify-content: space-between; margin-bottom: 0.5rem; }
        .comment-date { color: #a0aec0; font-size: 0.9rem; }
        .no-comments { color: #718096; text-align: center; padding: 2rem; }
        .article-sidebar { display: flex; flex-direction: column; gap: 1.5rem; }
        .sidebar-card { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .sidebar-card h3 { margin-bottom: 1rem; color: #2d3748; }
        .author-card { text-align: center; }
        .author-avatar { font-size: 4rem; margin-bottom: 1rem; }
        .author-card p { color: #718096; margin-bottom: 1rem; }
        .follow-btn { width: 100%; padding: 0.8rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s ease; }
        .follow-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
        .follow-btn.following { background: #e2e8f0; color: #4a5568; }
        .follow-btn.following:hover:not(:disabled) { background: #fed7d7; color: #e53e3e; box-shadow: none; }
        .follow-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .related-list { list-style: none; padding: 0; margin: 0; }
        .related-list li { margin-bottom: 1rem; }
        .related-list a { display: block; color: #4a5568; text-decoration: none; transition: color 0.3s ease; line-height: 1.5; }
        .related-list a:hover { color: #667eea; }
        .related-list .views { display: block; font-size: 0.85rem; color: #a0aec0; margin-top: 0.3rem; }
        .toc { list-style: none; padding: 0; margin: 0; }
        .toc li { margin-bottom: 0.8rem; }
        .toc a { color: #4a5568; text-decoration: none; transition: color 0.3s ease; }
        .toc a:hover { color: #667eea; }
        @media (max-width: 1024px) {
          .article-layout { grid-template-columns: 1fr; }
          .article-sidebar { order: 2; }
        }
        @media (max-width: 768px) {
          .article-title { font-size: 1.8rem; }
          .article-cover img { height: 250px; }
          .article-content { font-size: 1rem; }
          .article-actions { flex-direction: column; }
          .action-btn { width: 100%; }
        }
      `}</style>
    </div>
  );
}
