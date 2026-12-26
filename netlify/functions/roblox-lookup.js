
exports.handler = async (event) => {
  const username = (event.queryStringParameters?.username || '').trim();

  if (!username || username.length > 40) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Username tidak valid.' })
    };
  }

  try {
    const lookup = await fetch(
      'https://users.roblox.com/v1/usernames/users',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          usernames: [username],
          excludeBannedUsers: false
        })
      }
    );

    if (!lookup.ok) throw new Error('Roblox lookup failed');

    const result = await lookup.json();
    const user = result.data?.[0];

    if (!user) {
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ found: false })
      };
    }

    let avatarUrl = '';

    const thumb = await fetch(
      `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${user.id}&size=150x150&format=Png&isCircular=false`
    );

    if (thumb.ok) {
      const data = await thumb.json();
      avatarUrl = data.data?.[0]?.imageUrl || '';
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        found: true,
        account: {
          userId: user.id,
          username: user.name,
          displayName: user.displayName,
          avatarUrl
        }
      })
    };
  } catch (error) {
    return {
      statusCode: 502,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        error: 'Layanan Roblox sedang tidak tersedia.'
      })
    };
  }
};
