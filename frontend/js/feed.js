// Author: YourboyGeoff
const feed = document.getElementById('feed');
const statusLine = document.getElementById('status');
let me = null;
const isProfile = document.body.dataset.page === 'profile';
let who = new URLSearchParams(location.search).get('u');

// Creates an element. textContent keeps user text from running as code.
function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

// Runs an action and shows any error
async function attempt(action) {
  statusLine.textContent = '';
  try { await action(); }
  catch (err) { statusLine.textContent = err.message; alert(err.message); }
}

function authorRow(item) {
  const row = el('div', 'author');
  const picture = item.avatar_url ? el('img') : el('span', 'initial', item.full_name[0]);
  if (item.avatar_url) { picture.src = item.avatar_url; picture.alt = ''; }
  const name = el('div');
  const link = el('a');
  link.href = `/profile.html?u=${encodeURIComponent(item.username)}`;
  link.append(el('strong', '', item.full_name));
  name.append(link,
    el('div', '', `@${item.username}, ${new Date(item.created_at).toLocaleString()}`));
  row.append(picture, name);
  return row;
}

async function showComments(box, post, countButton) {
  const comments = await api(`/posts/${post.id}/comments`);
  countButton.textContent = `Comments (${comments.length})`;
  box.replaceChildren(...comments.map((c) => {
    const line = el('p');
    line.append(el('strong', '', `${c.full_name}: `), c.content);
    return line;
  }));
  if (!me) return;
  const form = el('form');
  const input = el('input');
  input.required = true;
  input.maxLength = 500;
  input.placeholder = 'Write a comment';
  form.append(input, el('button', '', 'Send'));
  form.onsubmit = (event) => {
    event.preventDefault();
    attempt(async () => {
      await api(`/posts/${post.id}/comments`, { method: 'POST', body: { content: input.value } });
      await showComments(box, post, countButton);
    });
  };
  box.append(form);
}

function postCard(post) {
  const card = el('article', 'card');
  card.append(authorRow(post), el('p', 'text', post.content));
  if (post.image_url) {
    const photo = el('img', 'photo');
    photo.src = post.image_url;
    photo.alt = 'Picture attached to this post';
    card.append(photo);
  }

  const actions = el('div', 'actions');
  const box = el('div', 'comments');
  box.hidden = true;

  const like = el('button');
  const drawLike = () => {
    like.textContent = `${post.liked ? 'Liked' : 'Like'} (${post.likes})`;
    like.setAttribute('aria-pressed', String(post.liked));
  };
  drawLike();
  like.onclick = () => attempt(async () => {
    if (!me) return (location.href = '/login.html');
    const result = await api(`/posts/${post.id}/like`, { method: post.liked ? 'DELETE' : 'POST' });
    Object.assign(post, result);
    drawLike();
  });

  const toggle = el('button', '', `Comments (${post.comments})`);
  toggle.onclick = () => attempt(async () => {
    box.hidden = !box.hidden;
    if (!box.hidden) await showComments(box, post, toggle);
  });
  actions.append(like, toggle);

  if (me && me.username === post.username) {
    const remove = el('button', '', 'Delete');
    remove.onclick = () => {
      if (!confirm('Delete this post?')) return;
      attempt(async () => {
        await api(`/posts/${post.id}`, { method: 'DELETE' });
        card.remove();
      });
    };
    actions.append(remove);
  }
  card.append(actions, box);
  return card;
}

async function loadFeed() {
  const posts = await api(who ? `/posts?username=${encodeURIComponent(who)}` : '/posts');
  feed.replaceChildren(...posts.map(postCard));
  statusLine.textContent = posts.length ? '' : 'No posts yet.';
}

const postForm = document.getElementById('post-form');
if (postForm) postForm.onsubmit = (event) => {
  event.preventDefault();
  const button = postForm.querySelector('button');
  button.disabled = true;
  attempt(async () => {
    const data = new FormData(postForm);
    if (!data.get('image').size) data.delete('image');
    await api('/posts', { method: 'POST', body: data });
    postForm.reset();
    await loadFeed();
  }).finally(() => (button.disabled = false));
};

(async () => {
  if (localStorage.getItem('token')) me = await api('/auth/me').catch(() => null);
  if (isProfile) {
    who = who || me?.username;
    if (!who) return (location.href = '/login.html');
    attempt(showProfile);
  } else {
    who = null;
    document.getElementById('guest').hidden = Boolean(me);
    postForm.hidden = !me;
  }
  attempt(loadFeed);
})();
