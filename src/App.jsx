import { Router, Route } from '@solidjs/router';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Articles from './pages/Articles.jsx';
import ArticleDetail from './pages/ArticleDetail.jsx';
import Popular from './pages/Popular.jsx';
import MyBlog from './pages/MyBlog.jsx';
import WriteArticle from './pages/WriteArticle.jsx';

function RootLayout(props) {
  return (
    <div class="app">
      <Header />
      <main class="main-content">
        {props.children}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Router root={RootLayout}>
      <Route path="/" component={Home} />
      <Route path="/articles" component={Articles} />
      <Route path="/article/:id" component={ArticleDetail} />
      <Route path="/popular" component={Popular} />
      <Route path="/myblog" component={MyBlog} />
      <Route path="/write" component={WriteArticle} />
      <Route path="/write/:id" component={WriteArticle} />
    </Router>
  );
}
