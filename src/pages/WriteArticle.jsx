import { createSignal, onMount, For, Show, createEffect } from 'solid-js';
import { useNavigate, useParams } from '@solidjs/router';
import { articleApi, categoryApi } from '../services/api.js';

export default function WriteArticle() {
  const navigate = useNavigate();
  const params = useParams();

  const [article, setArticle] = createSignal({
    title: '',
    category: 'frontend',
    tags: '',
    image: '',
    excerpt: '',
    content: ''
  });

  const [showPreview, setShowPreview] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const [categories, setCategories] = createSignal([]);
  const [loadingCategories, setLoadingCategories] = createSignal(true);
  const [loadingArticle, setLoadingArticle] = createSignal(false);

  const editMode = () => !!params.id;

  const loadCategories = async () => {
    setLoadingCategories(true);
    try {
      const response = await categoryApi.getCategories();
      const categoriesData = response.data || response;
      setCategories(categoriesData);
      if (categoriesData.length > 0 && !editMode()) {
        setArticle(prev => ({ ...prev, category: categoriesData[0].id }));
      }
    } catch (err) {
      console.error('加载分类失败:', err);
      setCategories([
        { id: 'frontend', name: '前端开发' },
        { id: 'web3', name: 'Web3' },
        { id: 'programming', name: '编程语言' },
        { id: 'design', name: '设计' }
      ]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const loadArticleForEdit = async () => {
    setLoadingArticle(true);
    try {
      const res = await articleApi.getArticleById(params.id);
      const data = res.data || res;
      setArticle({
        title: data.title || '',
        category: data.category_id || data.category || 'frontend',
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : (data.tags || ''),
        image: data.image || '',
        excerpt: data.excerpt || '',
        content: data.content || ''
      });
    } catch (err) {
      console.error('加载文章失败:', err);
      alert('加载文章失败，返回我的博客');
      navigate('/myblog');
    } finally {
      setLoadingArticle(false);
    }
  };

  const handleSubmit = async (isDraft = false) => {
    const art = article();
    if (!art.title.trim()) { alert('请输入文章标题'); return; }
    if (!art.content.trim()) { alert('请输入文章内容'); return; }
    setSaving(true);
    try {
      const articleData = {
        ...art,
        isDraft,
        tags: art.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        categoryId: art.category,
        author: '当前用户',
        date: new Date().toISOString().split('T')[0]
      };
      if (editMode()) {
        await articleApi.updateArticle(params.id, articleData);
        alert(isDraft ? '草稿已保存！' : '文章已更新并发布！');
        navigate('/myblog');
      } else {
        const response = await articleApi.createArticle(articleData);
        const created = response.data || response;
        const ids = JSON.parse(localStorage.getItem('myArticleIds') || '[]');
        ids.unshift(created.id);
        localStorage.setItem('myArticleIds', JSON.stringify(ids));
        alert(isDraft ? '草稿已保存！' : '文章已发布！');
        if (!isDraft) navigate('/articles');
      }
    } catch (err) {
      console.error('保存文章失败:', err);
      alert(err.response?.data?.message || '保存文章失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  const insertMarkdown = (type) => {
    const textarea = document.querySelector('.content-editor');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = article().content.substring(start, end);
    let newText = '';
    switch (type) {
      case 'bold': newText = `**${selectedText || '粗体文字'}**`; break;
      case 'italic': newText = `*${selectedText || '斜体文字'}*`; break;
      case 'heading': newText = `## ${selectedText || '标题'}`; break;
      case 'link': newText = `[${selectedText || '链接文字'}](url)`; break;
      case 'image': newText = `![${selectedText || '图片描述'}](图片URL)`; break;
      case 'code': newText = `\`${selectedText || '代码'}\``; break;
      case 'codeblock': newText = `\`\`\`\n${selectedText || '代码块'}\n\`\`\``; break;
      case 'list': newText = `- ${selectedText || '列表项'}`; break;
    }
    const content = article().content;
    setArticle(prev => ({ ...prev, content: content.substring(0, start) + newText + content.substring(end) }));
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 0);
  };

  // 自动生成摘要
  createEffect(() => {
    const content = article().content;
    if (content && !article().excerpt) {
      const plainText = content.replace(/[#*`\[\]]/g, '').trim();
      setArticle(prev => ({
        ...prev,
        excerpt: plainText.substring(0, 150) + (plainText.length > 150 ? '...' : '')
      }));
    }
  });

  const renderMarkdownPreview = (content) => {
    return content
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/##\s(.*?)(<br>|$)/g, '<h2>$1</h2>')
      .replace(/###\s(.*?)(<br>|$)/g, '<h3>$1</h3>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>')
      .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" />')
      .replace(/^-\s(.*?)(<br>|$)/gm, '<li>$1</li>');
  };

  onMount(async () => {
    await loadCategories();
    if (params.id) loadArticleForEdit();
  });

  return (
    <div class="write-article-page">
      <div class="container">
        <div class="page-header">
          <h1>{editMode() ? '✏️ 编辑文章' : '✍️ 写文章'}</h1>
          <div class="header-actions">
            <Show when={editMode()}>
              <button class="btn btn-secondary" onClick={() => navigate('/myblog')} disabled={saving()}>← 返回</button>
            </Show>
            <button class="btn btn-secondary" onClick={() => setShowPreview(!showPreview())} disabled={saving()}>
              {showPreview() ? '📝 编辑' : '👁️ 预览'}
            </button>
            <button class="btn btn-outline" onClick={() => handleSubmit(true)} disabled={saving()}>
              {saving() ? '保存中...' : '💾 保存草稿'}
            </button>
            <button class="btn btn-primary" onClick={() => handleSubmit(false)} disabled={saving()}>
              {saving() ? '发布中...' : (editMode() ? '🚀 更新发布' : '🚀 发布文章')}
            </button>
          </div>
        </div>

        <Show when={loadingArticle()}>
          <div class="loading-overlay">加载文章数据中...</div>
        </Show>

        <Show when={!showPreview()}>
          {/* 编辑模式 */}
          <div class="editor-container">
            <div class="form-section">
              <div class="form-group">
                <label for="title">文章标题 *</label>
                <input
                  id="title" type="text"
                  value={article().title}
                  onInput={(e) => setArticle(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="输入一个吸引人的标题..."
                  class="input-field title-input"
                  maxlength="100"
                />
                <span class="char-count">{article().title.length}/100</span>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="category">分类</label>
                  <select id="category" class="select-field"
                    value={article().category}
                    onChange={(e) => setArticle(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <For each={categories()}>
                      {(cat) => <option value={cat.id}>{cat.name}</option>}
                    </For>
                  </select>
                </div>
                <div class="form-group">
                  <label for="tags">标签</label>
                  <input
                    id="tags" type="text"
                    value={article().tags}
                    onInput={(e) => setArticle(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder="用逗号分隔，如: React, JavaScript, Web开发"
                    class="input-field"
                  />
                </div>
              </div>

              <div class="form-group">
                <label for="image">封面图片 URL</label>
                <input
                  id="image" type="url"
                  value={article().image}
                  onInput={(e) => setArticle(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                  class="input-field"
                />
                <Show when={article().image}>
                  <div class="image-preview">
                    <img src={article().image} alt="封面预览"
                      onError={() => setArticle(prev => ({ ...prev, image: '' }))}
                    />
                  </div>
                </Show>
              </div>

              <div class="form-group">
                <label for="excerpt">摘要</label>
                <textarea
                  id="excerpt"
                  value={article().excerpt}
                  onInput={(e) => setArticle(prev => ({ ...prev, excerpt: e.target.value }))}
                  placeholder="简短描述文章内容（自动生成，也可手动编辑）..."
                  class="textarea-field"
                  rows="3"
                  maxlength="300"
                ></textarea>
                <span class="char-count">{article().excerpt.length}/300</span>
              </div>
            </div>

            <div class="form-section">
              <label>文章内容 * (支持 Markdown)</label>
              <div class="markdown-toolbar">
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('bold')} title="粗体"><strong>B</strong></button>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('italic')} title="斜体"><em>I</em></button>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('heading')} title="标题">H</button>
                <div class="toolbar-divider"></div>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('link')} title="链接">🔗</button>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('image')} title="图片">🖼️</button>
                <div class="toolbar-divider"></div>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('code')} title="行内代码">{'<>'}</button>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('codeblock')} title="代码块">{'{ }'}</button>
                <button type="button" class="toolbar-btn" onClick={() => insertMarkdown('list')} title="列表">≡</button>
              </div>
              <textarea
                value={article().content}
                onInput={(e) => setArticle(prev => ({ ...prev, content: e.target.value }))}
                placeholder="开始写作...&#10;&#10;支持 Markdown 语法：&#10;- **粗体** 或 *斜体*&#10;- ## 标题&#10;- [链接](url)"
                class="textarea-field content-editor"
                rows="20"
              ></textarea>
              <div class="editor-tips">
                <span>💡 提示：支持 Markdown 语法</span>
                <span class="char-count">{article().content.length} 字符</span>
              </div>
            </div>
          </div>
        </Show>

        <Show when={showPreview()}>
          {/* 预览模式 */}
          <div class="preview-container">
            <div class="preview-header">
              <h1 class="preview-title">{article().title || '无标题'}</h1>
              <div class="preview-meta">
                <span>📁 {categories().find(c => c.id === article().category)?.name}</span>
                <Show when={article().tags}>
                  <span>🏷️ {article().tags}</span>
                </Show>
              </div>
            </div>
            <Show when={article().image}>
              <div class="preview-cover">
                <img src={article().image} alt={article().title} />
              </div>
            </Show>
            <Show when={article().excerpt}>
              <div class="preview-excerpt">
                <strong>摘要：</strong>{article().excerpt}
              </div>
            </Show>
            <div class="preview-content">
              <Show when={article().content} fallback={<p class="empty-content">暂无内容</p>}>
                <div innerHTML={renderMarkdownPreview(article().content)}></div>
              </Show>
            </div>
          </div>
        </Show>
      </div>

      <style>{`
        .write-article-page { min-height: calc(100vh - 80px); padding: 2rem 0 4rem; background: #f7fafc; }
        .container { max-width: 1000px; margin: 0 auto; padding: 0 1.5rem; }
        .page-header { background: white; padding: 2rem; border-radius: 12px; margin-bottom: 2rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .page-header h1 { font-size: 2rem; color: #2d3748; margin: 0; }
        .header-actions { display: flex; gap: 1rem; flex-wrap: wrap; }
        .editor-container { display: flex; flex-direction: column; gap: 2rem; }
        .form-section { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .form-section > label { display: block; font-size: 1.2rem; font-weight: 600; color: #2d3748; margin-bottom: 1rem; }
        .form-group { margin-bottom: 1.5rem; position: relative; }
        .form-group label { display: block; font-weight: 600; color: #4a5568; margin-bottom: 0.5rem; }
        .form-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; }
        .input-field, .select-field, .textarea-field { width: 100%; padding: 0.8rem 1rem; border: 2px solid #e2e8f0; border-radius: 8px; font-size: 1rem; font-family: inherit; transition: all 0.3s ease; }
        .input-field:focus, .select-field:focus, .textarea-field:focus { outline: none; border-color: #667eea; box-shadow: 0 0 0 3px rgba(102,126,234,0.1); }
        .title-input { font-size: 1.3rem; font-weight: 600; }
        .select-field { cursor: pointer; }
        .textarea-field { resize: vertical; line-height: 1.6; }
        .content-editor { font-family: 'Courier New', monospace; min-height: 400px; }
        .char-count { position: absolute; right: 0.5rem; bottom: -1.5rem; font-size: 0.85rem; color: #a0aec0; }
        .image-preview { margin-top: 1rem; border-radius: 8px; overflow: hidden; max-width: 400px; }
        .image-preview img { width: 100%; height: auto; display: block; }
        .markdown-toolbar { display: flex; gap: 0.5rem; padding: 0.8rem; background: #f7fafc; border: 2px solid #e2e8f0; border-bottom: none; border-radius: 8px 8px 0 0; flex-wrap: wrap; }
        .toolbar-btn { padding: 0.5rem 0.8rem; background: white; border: 1px solid #e2e8f0; border-radius: 6px; cursor: pointer; font-size: 0.95rem; transition: all 0.2s ease; min-width: 35px; }
        .toolbar-btn:hover { background: #667eea; color: white; border-color: #667eea; }
        .toolbar-divider { width: 1px; background: #e2e8f0; margin: 0 0.3rem; }
        .editor-tips { display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.85rem; color: #718096; }
        .preview-container { background: white; padding: 3rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .preview-header { margin-bottom: 2rem; }
        .preview-title { font-size: 2.5rem; color: #2d3748; margin-bottom: 1rem; line-height: 1.3; }
        .preview-meta { display: flex; gap: 1.5rem; color: #718096; flex-wrap: wrap; }
        .preview-cover { margin-bottom: 2rem; border-radius: 12px; overflow: hidden; }
        .preview-cover img { width: 100%; height: auto; display: block; }
        .preview-excerpt { background: #f7fafc; padding: 1.5rem; border-left: 4px solid #667eea; border-radius: 8px; margin-bottom: 2rem; line-height: 1.6; }
        .preview-content { font-size: 1.1rem; line-height: 1.8; color: #2d3748; }
        .empty-content { text-align: center; color: #a0aec0; padding: 3rem; }
        .loading-overlay { background: white; padding: 2rem; border-radius: 12px; text-align: center; color: #718096; box-shadow: 0 2px 8px rgba(0,0,0,0.1); margin-bottom: 2rem; }
        .btn { padding: 0.8rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; transition: all 0.3s ease; font-size: 0.95rem; }
        .btn-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
        .btn-secondary { background: #f7fafc; color: #4a5568; border: 2px solid #e2e8f0; }
        .btn-secondary:hover { background: #e2e8f0; }
        .btn-outline { background: white; color: #667eea; border: 2px solid #667eea; }
        .btn-outline:hover { background: #667eea; color: white; }
        .btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none !important; }
        @media (max-width: 768px) {
          .page-header { flex-direction: column; align-items: stretch; }
          .page-header h1 { font-size: 1.5rem; }
          .header-actions { flex-direction: column; }
          .header-actions .btn { width: 100%; }
          .form-section { padding: 1.5rem; }
          .preview-container { padding: 1.5rem; }
          .preview-title { font-size: 1.8rem; }
          .markdown-toolbar { gap: 0.3rem; }
          .toolbar-btn { padding: 0.4rem 0.6rem; font-size: 0.85rem; min-width: 30px; }
        }
      `}</style>
    </div>
  );
}
