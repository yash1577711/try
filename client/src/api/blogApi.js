import apiClient from './apiClient';

const blogApi = {
    // Get all published blog posts
    getBlogPosts: (params = {}) => {
        const queryParams = {};
        if (params.page) queryParams.page = params.page;
        if (params.limit) queryParams.limit = params.limit;
        if (params.tag) queryParams.tag = params.tag;
        return apiClient.get('/content/blog', { params: queryParams });
    },
    
    // Get single blog post by slug
    getBlogPostBySlug: (slug) => {
        return apiClient.get(`/content/blog/${slug}`);
    },
};

export default blogApi;
