// Author: YourboyGeoff
async function showProfile() {
  const user = await api(`/users/${encodeURIComponent(who)}`);
  const box = document.getElementById('profile');
  const picture = user.avatar_url ? el('img', 'big') : el('span', 'initial', user.full_name[0]);
  if (user.avatar_url) { picture.src = user.avatar_url; picture.alt = `${user.full_name}'s picture`; }
  box.replaceChildren(picture, el('h1', '', user.full_name), el('p', '', `@${user.username}`),
    el('p', 'text', user.bio),
    el('p', '', `Posts: ${user.posts}, Followers: ${user.followers}, Following: ${user.following}`));

  if (me && me.username === user.username) return box.append(editForm(user));

  const follow = el('button', '', user.is_following ? 'Unfollow' : 'Follow');
  follow.onclick = () => attempt(async () => {
    if (!me) return (location.href = '/login.html');
    await api(`/users/${user.username}/follow`, { method: user.is_following ? 'DELETE' : 'POST' });
    await showProfile();
  });
  box.append(follow);
}

function editForm(user) {
  const form = el('form');
  form.innerHTML = `
    <label>Full name <input name="full_name" maxlength="100" required></label>
    <label>Bio <textarea name="bio" maxlength="300" rows="3"></textarea></label>
    <label>New picture <input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"></label>
    <button>Save profile</button>`;
  form.elements.full_name.value = user.full_name;
  form.elements.bio.value = user.bio;
  form.onsubmit = (event) => {
    event.preventDefault();
    attempt(async () => {
      const { full_name, bio, avatar } = form.elements;
      await api('/users/me', { method: 'PUT', body: { full_name: full_name.value, bio: bio.value } });
      if (avatar.files[0]) {
        const data = new FormData();
        data.append('avatar', avatar.files[0]);
        await api('/users/me/avatar', { method: 'POST', body: data });
      }
      location.reload();
    });
  };
  return form;
}
