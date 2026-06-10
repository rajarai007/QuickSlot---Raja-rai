// Fires 5 parallel booking requests at the same slot from different users.
// Exactly one should get 201, the rest 409. Run with the server already up:
//   node scripts/concurrency-test.js
const BASE = process.env.API_URL || 'http://localhost:3000';

async function main() {
  const users = await get('/users');
  const venues = await get('/venues');
  if (users.length < 2 || venues.length < 1) {
    throw new Error('Need seeded users and venues - is the server pointing at the right DB?');
  }

  const venue = venues[0];
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { slots } = await get(`/venues/${venue._id}/slots?date=${tomorrow}`);
  const free = slots.find((s) => s.status === 'available');
  if (!free) {
    throw new Error(`No free slots at ${venue.name} on ${tomorrow} - cancel some bookings and retry`);
  }

  console.log(`Racing 5 requests for ${venue.name}, ${tomorrow}, ${free.label} ...`);

  const attempts = await Promise.all(
    Array.from({ length: 5 }, (_, i) =>
      fetch(`${BASE}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': users[i % users.length]._id,
        },
        body: JSON.stringify({ venueId: venue._id, date: tomorrow, startHour: free.startHour }),
      }).then(async (res) => ({ status: res.status, body: await res.json() }))
    )
  );

  attempts.forEach((a, i) => console.log(`  request ${i + 1}: ${a.status} ${JSON.stringify(a.body)}`));

  const wins = attempts.filter((a) => a.status === 201).length;
  const conflicts = attempts.filter((a) => a.status === 409).length;

  console.log(`\n${wins} succeeded, ${conflicts} got 409`);
  if (wins === 1 && conflicts === 4) {
    console.log('PASS: exactly one booking won the slot');
  } else {
    console.log('FAIL: expected exactly 1 success and 4 conflicts');
    process.exit(1);
  }
}

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status}`);
  return res.json();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
