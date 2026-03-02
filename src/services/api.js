import request from './request.js';
import { API_ENDPOINTS } from '../config/api.js';

/** 文章相关 API */
export const articleApi = {
  getArticles: (params = {}) => request({ method: 'GET', url: API_ENDPOINTS.ARTICLES, params }),
  getArticleById: (id) => request({ method: 'GET', url: API_ENDPOINTS.ARTICLE_DETAIL(id) }),
  getPopularArticles: (params = {}) => request({ method: 'GET', url: API_ENDPOINTS.POPULAR_ARTICLES, params }),
  createArticle: (data) => request({ method: 'POST', url: API_ENDPOINTS.CREATE_ARTICLE, data }),
  updateArticle: (id, data) => request({ method: 'PUT', url: API_ENDPOINTS.UPDATE_ARTICLE(id), data }),
  deleteArticle: (id) => request({ method: 'DELETE', url: API_ENDPOINTS.DELETE_ARTICLE(id) }),
};

/** 分类相关 API */
export const categoryApi = {
  getCategories: () => request({ method: 'GET', url: API_ENDPOINTS.CATEGORIES }),
};

/** 标签相关 API */
export const tagApi = {
  getTags: () => request({ method: 'GET', url: API_ENDPOINTS.TAGS }),
};

/** 评论相关 API */
export const commentApi = {
  getComments: (articleId) => request({ method: 'GET', url: API_ENDPOINTS.COMMENTS(articleId) }),
  createComment: (articleId, data) => request({ method: 'POST', url: API_ENDPOINTS.CREATE_COMMENT(articleId), data }),
};

/** 关注相关 API */
export const followApi = {
  getFollowStatus: (authorId) => request({ method: 'GET', url: API_ENDPOINTS.FOLLOW_AUTHOR(authorId) }),
  followAuthor: (authorId) => request({ method: 'POST', url: API_ENDPOINTS.FOLLOW_AUTHOR(authorId) }),
  unfollowAuthor: (authorId) => request({ method: 'DELETE', url: API_ENDPOINTS.UNFOLLOW_AUTHOR(authorId) }),
};

/** 点赞相关 API */
export const likeApi = {
  getLikeStatus: (articleId) => request({ method: 'GET', url: API_ENDPOINTS.ARTICLE_LIKE(articleId) }),
  likeArticle: (articleId) => request({ method: 'POST', url: API_ENDPOINTS.ARTICLE_LIKE(articleId) }),
  unlikeArticle: (articleId) => request({ method: 'DELETE', url: API_ENDPOINTS.ARTICLE_LIKE(articleId) }),
};

/** 收藏相关 API */
export const bookmarkApi = {
  getBookmarkStatus: (articleId) => request({ method: 'GET', url: API_ENDPOINTS.ARTICLE_BOOKMARK(articleId) }),
  bookmarkArticle: (articleId) => request({ method: 'POST', url: API_ENDPOINTS.ARTICLE_BOOKMARK(articleId) }),
  unbookmarkArticle: (articleId) => request({ method: 'DELETE', url: API_ENDPOINTS.ARTICLE_BOOKMARK(articleId) }),
};

/** 订阅相关 API */
export const subscribeApi = {
  subscribe: (email) => request({ method: 'POST', url: API_ENDPOINTS.SUBSCRIBE, data: { email } }),
};

/** 职业历程相关 API */
export const timelineApi = {
  getTimeline: () => request({ method: 'GET', url: API_ENDPOINTS.TIMELINE }),
  addItem: (data) => request({ method: 'POST', url: API_ENDPOINTS.TIMELINE, data }),
  updateItem: (id, data) => request({ method: 'PUT', url: API_ENDPOINTS.TIMELINE_ITEM(id), data }),
  deleteItem: (id) => request({ method: 'DELETE', url: API_ENDPOINTS.TIMELINE_ITEM(id) }),
};

/** 用户相关 API */
export const userApi = {
  getUserProfile: () => request({ method: 'GET', url: API_ENDPOINTS.USER_PROFILE }),
  getUserStats: () => request({ method: 'GET', url: API_ENDPOINTS.USER_STATS }),
};
