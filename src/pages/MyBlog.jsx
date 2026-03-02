import { createSignal, onMount, For, Show, Switch, Match } from 'solid-js';
import { A, useNavigate } from '@solidjs/router';
import Loading from '../components/Loading.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import { userApi, articleApi, timelineApi } from '../services/api.js';

const defaultData = {
  skills: [
    { name: 'JavaScript', level: 95, icon: '🟨' },
    { name: 'SolidJS', level: 90, icon: '🔵' },
    { name: 'React', level: 85, icon: '⚛️' },
    { name: 'TypeScript', level: 88, icon: '🔷' },
    { name: 'Node.js', level: 82, icon: '🟩' },
    { name: 'Web3', level: 75, icon: '⛓️' }
  ],
  timeline: [
    { id: 1, year: '2024', title: '全栈开发工程师', company: '科技公司', description: '负责前端架构设计和技术分享' },
    { id: 2, year: '2023', title: '高级前端工程师', company: '互联网公司', description: '主导多个大型项目的前端开发' },
    { id: 3, year: '2022', title: '前端工程师', company: '创业公司', description: '参与产品从0到1的建设' },
    { id: 4, year: '2021', title: '开始博客写作', company: '个人', description: '分享技术心得和学习笔记' }
  ],
  projects: [
    { name: 'Web3 钱包应用', description: '基于 SolidJS 开发的去中心化钱包', tech: ['SolidJS', 'Web3.js', 'Ethers.js'], link: '#', image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=250&fit=crop' },
    { name: '博客管理系统', description: '全栈博客平台，支持 Markdown', tech: ['React', 'Node.js', 'MongoDB'], link: '#', image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=400&h=250&fit=crop' },
    { name: '数据可视化平台', description: '企业级数据分析和可视化工具', tech: ['Vue', 'D3.js', 'Python'], link: '#', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop' }
  ],
  socialLinks: [
    { name: 'GitHub', icon: '🐙', url: 'https://github.com' },
    { name: 'Twitter', icon: '🐦', url: 'https://twitter.com' },
    { name: 'LinkedIn', icon: '💼', url: 'https://linkedin.com' },
    { name: 'Email', icon: '📧', url: 'mailto:blog@example.com' }
  ],
  stats: [
    { label: '文章', value: '120+', icon: '📝' },
    { label: '粉丝', value: '5.2k', icon: '👥' },
    { label: '点赞', value: '12k', icon: '❤️' },
    { label: '浏览', value: '50k+', icon: '👁️' }
  ]
};

export default function MyBlog() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = createSignal(null);
  const [skills, setSkills] = createSignal(defaultData.skills);
  const [timeline, setTimeline] = createSignal(defaultData.timeline);
  const [projects, setProjects] = createSignal(defaultData.projects);
  const [socialLinks, setSocialLinks] = createSignal(defaultData.socialLinks);
  const [stats, setStats] = createSignal(defaultData.stats);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal(null);
  const [myArticles, setMyArticles] = createSignal([]);
  const [articlesLoading, setArticlesLoading] = createSignal(false);
  const [deletingId, setDeletingId] = createSignal(null);
  const [publishingId, setPublishingId] = createSignal(null);

  // 职业历程模态框
  const [showTimelineModal, setShowTimelineModal] = createSignal(false);
  const [editingTimelineId, setEditingTimelineId] = createSignal(null);
  const [timelineForm, setTimelineForm] = createSignal({ year: '', title: '', company: '', description: '' });
  const [timelineFormError, setTimelineFormError] = createSignal('');
  const [timelineSaving, setTimelineSaving] = createSignal(false);

  const openAddTimeline = () => {
    setTimelineForm({ year: '', title: '', company: '', description: '' });
    setEditingTimelineId(null);
    setTimelineFormError('');
    setShowTimelineModal(true);
  };

  const openEditTimeline = (item) => {
    setTimelineForm({ year: item.year, title: item.title, company: item.company || '', description: item.description || '' });
    setEditingTimelineId(item.id);
    setTimelineFormError('');
    setShowTimelineModal(true);
  };

  const closeTimelineModal = () => setShowTimelineModal(false);

  const saveTimeline = async () => {
    const form = timelineForm();
    if (!form.year.trim() || !form.title.trim()) {
      setTimelineFormError('年份和职位标题为必填项');
      return;
    }
    setTimelineSaving(true);
    setTimelineFormError('');
    try {
      if (editingTimelineId() === null) {
        const res = await timelineApi.addItem({ ...form });
        const newItem = res.data || res;
        setTimeline([newItem, ...timeline()]);
      } else {
        const res = await timelineApi.updateItem(editingTimelineId(), { ...form });
        const updatedItem = res.data || res;
        setTimeline(timeline().map(t => t.id === editingTimelineId() ? updatedItem : t));
      }
      setShowTimelineModal(false);
    } catch (err) {
      setTimelineFormError(err.response?.data?.message || '保存失败，请稍后重试');
    } finally {
      setTimelineSaving(false);
    }
  };

  const deleteTimelineItem = async (id) => {
    if (!confirm('确定要删除这条职业经历吗？')) return;
    try {
      await timelineApi.deleteItem(id);
      setTimeline(timeline().filter(t => t.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || '删除失败，请稍后重试');
    }
  };

  const loadUserData = async () => {
    setLoading(true);
    setError(null);
    try {
      const profileData = await userApi.getUserProfile();
      const profileResult = profileData.data || profileData;
      setUserProfile(profileResult);
      setSkills(profileResult.skills || defaultData.skills);
      setTimeline(profileResult.timeline || defaultData.timeline);
      setProjects(profileResult.projects || defaultData.projects);
      setSocialLinks(profileResult.socialLinks || defaultData.socialLinks);
      setStats(profileResult.stats || defaultData.stats);
    } catch (err) {
      console.error('加载用户数据失败:', err);
      setError(err.response?.data?.message || '加载用户数据失败，使用默认数据');
      setUserProfile({ name: '张三', title: '全栈开发工程师 | 技术博主', bio: '热爱编程，专注于前端开发和 Web3 技术。通过博客分享技术见解，帮助更多人学习和成长。相信技术可以改变世界 🚀' });
    } finally {
      setLoading(false);
    }
  };

  const loadMyArticles = async () => {
    setArticlesLoading(true);
    try {
      const ids = JSON.parse(localStorage.getItem('myArticleIds') || '[]');
      if (ids.length === 0) { setMyArticles([]); return; }
      const results = await Promise.all(ids.map(id => articleApi.getArticleById(id).catch(() => null)));
      setMyArticles(results.filter(Boolean).map(r => r.data || r));
    } catch (err) {
      console.error('加载我的文章失败:', err);
    } finally {
      setArticlesLoading(false);
    }
  };

  const deleteArticle = async (id) => {
    if (!confirm('确定要删除这篇文章吗？此操作不可恢复。')) return;
    setDeletingId(id);
    try {
      await articleApi.deleteArticle(id);
      const ids = JSON.parse(localStorage.getItem('myArticleIds') || '[]');
      localStorage.setItem('myArticleIds', JSON.stringify(ids.filter(i => i !== id)));
      setMyArticles(myArticles().filter(a => a.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || '删除失败，请稍后重试');
    } finally {
      setDeletingId(null);
    }
  };

  const publishArticle = async (article) => {
    setPublishingId(article.id);
    try {
      const res = await articleApi.updateArticle(article.id, { isDraft: false });
      const updated = res.data || res;
      setMyArticles(myArticles().map(a => a.id === article.id ? updated : a));
    } catch (err) {
      alert(err.response?.data?.message || '发布失败，请稍后重试');
    } finally {
      setPublishingId(null);
    }
  };

  onMount(() => { loadUserData(); loadMyArticles(); });

  return (
    <Switch>
      <Match when={loading()}>
        <div class="myblog-page"><Loading message="加载个人信息中..." size="large" /></div>
      </Match>
      <Match when={error() && !userProfile()}>
        <div class="myblog-page"><ErrorMessage message={error()} onRetry={loadUserData} /></div>
      </Match>
      <Match when={!loading()}>
        <div class="myblog-page">
          {/* 个人简介区 */}
          <section class="profile-hero">
            <div class="container">
              <div class="profile-content">
                <div class="avatar-section">
                  <div class="avatar">👨‍💻</div>
                  <div class="status-badge">✨ 在线</div>
                </div>
                <div class="profile-info">
                  <h1>{userProfile()?.name || '张三'}</h1>
                  <p class="title">{userProfile()?.title || '全栈开发工程师 | 技术博主'}</p>
                  <p class="bio">{userProfile()?.bio || '热爱编程，专注于前端开发和 Web3 技术。通过博客分享技术见解，帮助更多人学习和成长。相信技术可以改变世界 🚀'}</p>
                  <div class="social-links">
                    <For each={socialLinks()}>
                      {(social) => (
                        <a href={social.url} class="social-link" target="_blank" rel="noopener">
                          <span class="social-icon">{social.icon}</span>
                          <span class="social-name">{social.name}</span>
                        </a>
                      )}
                    </For>
                  </div>
                  <div class="profile-actions">
                    <button class="btn btn-primary">📩 联系我</button>
                    <button class="btn btn-secondary">📄 下载简历</button>
                  </div>
                </div>
              </div>
              <div class="stats-grid">
                <For each={stats()}>
                  {(stat) => (
                    <div class="stat-card">
                      <div class="stat-icon">{stat.icon}</div>
                      <div class="stat-value">{stat.value}</div>
                      <div class="stat-label">{stat.label}</div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </section>

          {/* 我的文章 */}
          <section class="my-articles-section">
            <div class="container">
              <div class="section-title-row">
                <h2>📝 我的文章</h2>
                <A href="/write" class="btn btn-primary">+ 写文章</A>
              </div>
              <Show when={articlesLoading()}>
                <div class="articles-loading">加载中...</div>
              </Show>
              <Show when={!articlesLoading() && myArticles().length === 0}>
                <div class="articles-empty">
                  <p>还没有发布任何文章</p>
                  <A href="/write" class="btn btn-primary">去写第一篇文章</A>
                </div>
              </Show>
              <Show when={!articlesLoading() && myArticles().length > 0}>
                <div class="articles-list">
                  <For each={myArticles()}>
                    {(article) => (
                      <div class="article-row">
                        <div class="article-status">
                          <span class={`status-tag${article.is_draft ? ' draft' : ''}`}>
                            {article.is_draft ? '草稿' : '已发布'}
                          </span>
                        </div>
                        <div class="article-info">
                          <A href={`/article/${article.id}`} class="article-title">{article.title}</A>
                          <div class="article-meta">
                            <span>📅 {article.date}</span>
                            <span>👁️ {article.views || 0} 次浏览</span>
                            <span>📁 {article.category || '未分类'}</span>
                          </div>
                        </div>
                        <div class="article-actions">
                          <Show when={article.is_draft}>
                            <button
                              class="action-btn publish-btn"
                              disabled={publishingId() === article.id}
                              onClick={() => publishArticle(article)}
                            >
                              {publishingId() === article.id ? '发布中...' : '🚀 发布'}
                            </button>
                          </Show>
                          <button class="action-btn edit-btn" onClick={() => navigate(`/write/${article.id}`)}>✏️ 编辑</button>
                          <button
                            class="action-btn delete-btn"
                            disabled={deletingId() === article.id}
                            onClick={() => deleteArticle(article.id)}
                          >
                            {deletingId() === article.id ? '删除中...' : '🗑️ 删除'}
                          </button>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          </section>

          {/* 技能展示 */}
          <section class="skills-section">
            <div class="container">
              <h2>💪 技能专长</h2>
              <div class="skills-grid">
                <For each={skills()}>
                  {(skill) => (
                    <div class="skill-item">
                      <div class="skill-header">
                        <span class="skill-icon">{skill.icon}</span>
                        <span class="skill-name">{skill.name}</span>
                        <span class="skill-percent">{skill.level}%</span>
                      </div>
                      <div class="skill-bar">
                        <div class="skill-progress" style={`width: ${skill.level}%`}></div>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </section>

          {/* 项目展示 */}
          <section class="projects-section">
            <div class="container">
              <h2>🚀 精选项目</h2>
              <div class="projects-grid">
                <For each={projects()}>
                  {(project) => (
                    <div class="project-card">
                      <div class="project-image">
                        <img src={project.image} alt={project.name} />
                        <div class="project-overlay">
                          <a href={project.link} class="view-project">查看项目 →</a>
                        </div>
                      </div>
                      <div class="project-content">
                        <h3>{project.name}</h3>
                        <p>{project.description}</p>
                        <div class="project-tech">
                          <For each={project.tech}>
                            {(tech) => <span class="tech-tag">{tech}</span>}
                          </For>
                        </div>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </section>

          {/* 时间线 */}
          <section class="timeline-section">
            <div class="container">
              <div class="section-title-row">
                <h2>📅 职业历程</h2>
                <button class="btn-timeline-add" onClick={openAddTimeline}>+ 添加经历</button>
              </div>
              <div class="timeline">
                <For each={timeline()}>
                  {(item, index) => (
                    <div class={`timeline-item${index() % 2 === 0 ? ' left' : ' right'}`}>
                      <div class="timeline-marker"></div>
                      <div class="timeline-content">
                        <div class="timeline-year">{item.year}</div>
                        <h3>{item.title}</h3>
                        <p class="timeline-company">{item.company}</p>
                        <p class="timeline-desc">{item.description}</p>
                        <div class="timeline-actions">
                          <button class="tl-btn tl-edit" onClick={() => openEditTimeline(item)}>✏️ 编辑</button>
                          <button class="tl-btn tl-delete" onClick={() => deleteTimelineItem(item.id)}>🗑️ 删除</button>
                        </div>
                      </div>
                    </div>
                  )}
                </For>
                <Show when={timeline().length === 0}>
                  <div class="timeline-empty">还没有职业经历，点击右上角添加</div>
                </Show>
              </div>
            </div>
          </section>

          {/* 职业历程 模态框 */}
          <Show when={showTimelineModal()}>
            <div class="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeTimelineModal()}>
              <div class="modal-box">
                <div class="modal-header">
                  <h3>{editingTimelineId() === null ? '添加职业经历' : '编辑职业经历'}</h3>
                  <button class="modal-close" onClick={closeTimelineModal}>✕</button>
                </div>
                <div class="modal-body">
                  <Show when={timelineFormError()}>
                    <p class="form-error">{timelineFormError()}</p>
                  </Show>
                  <label class="form-label">
                    年份 <span class="required">*</span>
                    <input class="form-input" type="text" placeholder="例：2024"
                      value={timelineForm().year}
                      onInput={(e) => setTimelineForm({ ...timelineForm(), year: e.target.value })}
                    />
                  </label>
                  <label class="form-label">
                    职位标题 <span class="required">*</span>
                    <input class="form-input" type="text" placeholder="例：全栈开发工程师"
                      value={timelineForm().title}
                      onInput={(e) => setTimelineForm({ ...timelineForm(), title: e.target.value })}
                    />
                  </label>
                  <label class="form-label">
                    公司 / 组织
                    <input class="form-input" type="text" placeholder="例：科技公司"
                      value={timelineForm().company}
                      onInput={(e) => setTimelineForm({ ...timelineForm(), company: e.target.value })}
                    />
                  </label>
                  <label class="form-label">
                    描述
                    <textarea class="form-textarea" rows="3" placeholder="简短描述这段经历..."
                      value={timelineForm().description}
                      onInput={(e) => setTimelineForm({ ...timelineForm(), description: e.target.value })}
                    ></textarea>
                  </label>
                </div>
                <div class="modal-footer">
                  <button class="btn-modal-cancel" disabled={timelineSaving()} onClick={closeTimelineModal}>取消</button>
                  <button class="btn-modal-save" disabled={timelineSaving()} onClick={saveTimeline}>
                    {timelineSaving() ? '保存中...' : '保存'}
                  </button>
                </div>
              </div>
            </div>
          </Show>

          {/* CTA 区域 */}
          <section class="cta-section">
            <div class="container">
              <div class="cta-card">
                <h2>💬 让我们一起交流</h2>
                <p>如果你对我的文章感兴趣，或者想要交流技术问题，欢迎随时联系我！</p>
                <div class="cta-buttons">
                  <A href="/articles" class="btn btn-primary">浏览文章</A>
                  <button class="btn btn-secondary">发送消息</button>
                </div>
              </div>
            </div>
          </section>

          <style>{`
            .myblog-page { min-height: calc(100vh - 80px); }
            .container { max-width: 1200px; margin: 0 auto; padding: 0 1.5rem; }
            section { padding: 4rem 0; }
            section h2 { font-size: 2.5rem; text-align: center; margin-bottom: 3rem; color: #2d3748; }
            .profile-hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 5rem 0 3rem; }
            .profile-content { display: flex; gap: 3rem; align-items: center; margin-bottom: 3rem; }
            .avatar-section { position: relative; }
            .avatar { width: 200px; height: 200px; border-radius: 50%; background: white; display: flex; align-items: center; justify-content: center; font-size: 6rem; box-shadow: 0 10px 30px rgba(0,0,0,0.3); }
            .status-badge { position: absolute; bottom: 10px; right: 10px; background: #10b981; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem; font-weight: 600; box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
            .profile-info { flex: 1; }
            .profile-info h1 { font-size: 3rem; margin-bottom: 0.5rem; }
            .profile-info .title { font-size: 1.3rem; opacity: 0.95; margin-bottom: 1rem; }
            .profile-info .bio { font-size: 1.1rem; line-height: 1.6; opacity: 0.9; margin-bottom: 1.5rem; }
            .social-links { display: flex; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
            .social-link { display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1.2rem; background: rgba(255,255,255,0.2); border-radius: 8px; text-decoration: none; color: white; transition: all 0.3s ease; }
            .social-link:hover { background: rgba(255,255,255,0.3); transform: translateY(-2px); }
            .social-icon { font-size: 1.2rem; }
            .profile-actions { display: flex; gap: 1rem; flex-wrap: wrap; }
            .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
            .stat-card { background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); padding: 1.5rem; border-radius: 12px; text-align: center; transition: transform 0.3s ease; }
            .stat-card:hover { transform: translateY(-5px); background: rgba(255,255,255,0.2); }
            .stat-icon { font-size: 2rem; margin-bottom: 0.5rem; }
            .stat-value { font-size: 2rem; font-weight: bold; margin-bottom: 0.3rem; }
            .stat-label { opacity: 0.9; }
            .my-articles-section { background: white; }
            .section-title-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
            .section-title-row h2 { font-size: 2.5rem; color: #2d3748; margin: 0; text-align: left; }
            .articles-loading, .articles-empty { text-align: center; padding: 3rem; color: #718096; background: #f7fafc; border-radius: 12px; }
            .articles-empty p { margin-bottom: 1.5rem; font-size: 1.1rem; }
            .articles-list { display: flex; flex-direction: column; gap: 1rem; }
            .article-row { display: flex; align-items: center; gap: 1.5rem; padding: 1.25rem 1.5rem; background: #f7fafc; border-radius: 12px; border: 1px solid #e2e8f0; transition: box-shadow 0.2s ease; }
            .article-row:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
            .status-tag { display: inline-block; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; white-space: nowrap; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
            .status-tag.draft { background: #e2e8f0; color: #718096; }
            .article-info { flex: 1; min-width: 0; }
            .article-title { display: block; font-size: 1.05rem; font-weight: 600; color: #2d3748; text-decoration: none; margin-bottom: 0.4rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 0.2s ease; }
            .article-title:hover { color: #667eea; }
            .article-meta { display: flex; gap: 1rem; font-size: 0.85rem; color: #a0aec0; flex-wrap: wrap; }
            .article-actions { display: flex; gap: 0.6rem; flex-shrink: 0; }
            .action-btn { padding: 0.5rem 1rem; border-radius: 8px; font-size: 0.9rem; font-weight: 500; cursor: pointer; border: none; transition: all 0.2s ease; white-space: nowrap; }
            .action-btn:disabled { opacity: 0.6; cursor: not-allowed; }
            .publish-btn { background: #ebf8ff; color: #3182ce; border: 1px solid #bee3f8; }
            .publish-btn:hover:not(:disabled) { background: #3182ce; color: white; }
            .edit-btn { background: #f0fff4; color: #38a169; border: 1px solid #c6f6d5; }
            .edit-btn:hover:not(:disabled) { background: #38a169; color: white; }
            .delete-btn { background: #fff5f5; color: #e53e3e; border: 1px solid #fed7d7; }
            .delete-btn:hover:not(:disabled) { background: #e53e3e; color: white; }
            .skills-section { background: #f7fafc; }
            .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; }
            .skill-item { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .skill-header { display: flex; align-items: center; gap: 0.8rem; margin-bottom: 1rem; }
            .skill-icon { font-size: 1.5rem; }
            .skill-name { flex: 1; font-weight: 600; color: #2d3748; }
            .skill-percent { color: #667eea; font-weight: 600; }
            .skill-bar { height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
            .skill-progress { height: 100%; background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); border-radius: 4px; transition: width 1s ease; }
            .projects-section { background: white; }
            .projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 2rem; }
            .project-card { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1); transition: transform 0.3s ease; }
            .project-card:hover { transform: translateY(-5px); box-shadow: 0 8px 20px rgba(0,0,0,0.15); }
            .project-image { position: relative; height: 200px; overflow: hidden; }
            .project-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease; }
            .project-card:hover .project-image img { transform: scale(1.1); }
            .project-overlay { position: absolute; inset: 0; background: rgba(102,126,234,0.9); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s ease; }
            .project-card:hover .project-overlay { opacity: 1; }
            .view-project { color: white; text-decoration: none; font-weight: 600; font-size: 1.1rem; }
            .project-content { padding: 1.5rem; }
            .project-content h3 { font-size: 1.3rem; color: #2d3748; margin-bottom: 0.5rem; }
            .project-content p { color: #718096; margin-bottom: 1rem; }
            .project-tech { display: flex; gap: 0.5rem; flex-wrap: wrap; }
            .tech-tag { background: #f7fafc; color: #667eea; padding: 0.4rem 0.8rem; border-radius: 6px; font-size: 0.85rem; font-weight: 500; }
            .timeline-section { background: #f7fafc; }
            .timeline { position: relative; max-width: 800px; margin: 0 auto; padding: 2rem 0; }
            .timeline::before { content: ''; position: absolute; left: 50%; transform: translateX(-50%); width: 4px; height: 100%; background: linear-gradient(180deg, #667eea 0%, #764ba2 100%); }
            .timeline-item { position: relative; margin-bottom: 3rem; display: flex; }
            .timeline-item.left { justify-content: flex-end; padding-right: calc(50% + 30px); }
            .timeline-item.right { justify-content: flex-start; padding-left: calc(50% + 30px); }
            .timeline-marker { position: absolute; left: 50%; transform: translateX(-50%); width: 20px; height: 20px; background: #667eea; border: 4px solid white; border-radius: 50%; z-index: 1; }
            .timeline-content { background: white; padding: 1.5rem; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); max-width: 350px; }
            .timeline-year { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 0.3rem 0.8rem; border-radius: 20px; font-weight: 600; font-size: 0.9rem; margin-bottom: 0.8rem; }
            .timeline-content h3 { font-size: 1.2rem; color: #2d3748; margin-bottom: 0.5rem; }
            .timeline-company { color: #667eea; font-weight: 600; margin-bottom: 0.5rem; }
            .timeline-desc { color: #718096; line-height: 1.5; }
            .btn-timeline-add { padding: 0.6rem 1.4rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 8px; font-size: 0.95rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; white-space: nowrap; }
            .btn-timeline-add:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
            .timeline-actions { display: flex; gap: 0.5rem; margin-top: 1rem; }
            .tl-btn { padding: 0.35rem 0.85rem; border-radius: 6px; font-size: 0.82rem; font-weight: 500; cursor: pointer; border: none; transition: all 0.2s ease; }
            .tl-edit { background: #f0fff4; color: #38a169; border: 1px solid #c6f6d5; }
            .tl-edit:hover { background: #38a169; color: white; }
            .tl-delete { background: #fff5f5; color: #e53e3e; border: 1px solid #fed7d7; }
            .tl-delete:hover { background: #e53e3e; color: white; }
            .timeline-empty { text-align: center; color: #a0aec0; padding: 3rem; background: white; border-radius: 12px; font-size: 1rem; }
            .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
            .modal-box { background: white; border-radius: 16px; width: 100%; max-width: 480px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); overflow: hidden; }
            .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.5rem; border-bottom: 1px solid #e2e8f0; }
            .modal-header h3 { font-size: 1.2rem; color: #2d3748; margin: 0; }
            .modal-close { background: none; border: none; font-size: 1.1rem; color: #a0aec0; cursor: pointer; padding: 0.2rem 0.4rem; border-radius: 4px; transition: background 0.2s; }
            .modal-close:hover { background: #f7fafc; color: #4a5568; }
            .modal-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
            .form-label { display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.9rem; font-weight: 600; color: #4a5568; }
            .required { color: #e53e3e; }
            .form-input, .form-textarea { padding: 0.6rem 0.9rem; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 0.95rem; color: #2d3748; transition: border-color 0.2s; outline: none; font-family: inherit; }
            .form-input:focus, .form-textarea:focus { border-color: #667eea; box-shadow: 0 0 0 3px rgba(102,126,234,0.15); }
            .form-textarea { resize: vertical; }
            .form-error { color: #e53e3e; font-size: 0.88rem; background: #fff5f5; border: 1px solid #fed7d7; border-radius: 6px; padding: 0.5rem 0.8rem; margin: 0; }
            .modal-footer { display: flex; justify-content: flex-end; gap: 0.75rem; padding: 1rem 1.5rem; border-top: 1px solid #e2e8f0; }
            .btn-modal-cancel { padding: 0.6rem 1.4rem; border-radius: 8px; border: 1px solid #e2e8f0; background: white; color: #4a5568; font-size: 0.95rem; font-weight: 500; cursor: pointer; transition: background 0.2s; }
            .btn-modal-cancel:hover { background: #f7fafc; }
            .btn-modal-save { padding: 0.6rem 1.4rem; border-radius: 8px; border: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; font-size: 0.95rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
            .btn-modal-save:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
            .cta-section { background: white; }
            .cta-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 4rem 3rem; border-radius: 16px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.15); }
            .cta-card h2 { color: white; margin-bottom: 1rem; }
            .cta-card p { font-size: 1.2rem; opacity: 0.95; margin-bottom: 2rem; }
            .cta-buttons { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
            .btn { display: inline-block; padding: 0.8rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600; transition: all 0.3s ease; cursor: pointer; border: none; font-size: 1rem; }
            .btn-primary { background: white; color: #667eea; }
            .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.2); }
            .btn-secondary { background: rgba(255,255,255,0.2); color: white; border: 2px solid white; }
            .btn-secondary:hover { background: white; color: #667eea; }
            @media (max-width: 1024px) {
              .profile-content { flex-direction: column; text-align: center; }
              .social-links, .profile-actions { justify-content: center; }
              .timeline::before { left: 0; }
              .timeline-item.left, .timeline-item.right { justify-content: flex-start; padding-left: 30px; padding-right: 0; }
              .timeline-marker { left: 0; }
            }
            @media (max-width: 768px) {
              .avatar { width: 150px; height: 150px; font-size: 4rem; }
              .profile-info h1 { font-size: 2rem; }
              section h2 { font-size: 2rem; }
              .projects-grid, .skills-grid { grid-template-columns: 1fr; }
              .cta-card { padding: 3rem 1.5rem; }
              .article-row { flex-direction: column; align-items: flex-start; gap: 1rem; }
              .article-actions { width: 100%; }
              .action-btn { flex: 1; text-align: center; }
              .section-title-row h2 { font-size: 1.8rem; }
            }
          `}</style>
        </div>
      </Match>
    </Switch>
  );
}
