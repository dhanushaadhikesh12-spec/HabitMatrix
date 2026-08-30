const Auth = {
    getToken() {
        return localStorage.getItem('habit_jwt_token');
    },
    setToken(token) {
        localStorage.setItem('habit_jwt_token', token);
    },
    removeToken() {
        localStorage.removeItem('habit_jwt_token');
    },
    isAuthenticated() {
        return !!this.getToken();
    }
};