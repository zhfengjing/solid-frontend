import { render } from 'solid-js/web';
import './app.css';
import App from './App.jsx';

// 为匿名用户生成唯一标识作为认证 token
if (!localStorage.getItem('token')) {
  localStorage.setItem('token', crypto.randomUUID());
}

render(() => <App />, document.getElementById('root'));
