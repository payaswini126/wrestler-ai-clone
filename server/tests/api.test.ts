import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app.js';
import { CHECKS } from '../src/content.js';
import { angleAt, measure } from '../src/geometry.js';

const H = { 'x-workspace': 'test-athlete-1' };

describe('geometry', () => {
  it('measures a right angle and a straight leg', () => {
    expect(Math.round(angleAt([0, 0], [0, 1], [1, 1]))).toBe(90);
    const m = measure({ head: [0.5, 0.1], shoulder: [0.5, 0.2], hip: [0.5, 0.5], knee: [0.5, 0.7], ankle: [0.5, 0.9] });
    expect(Math.round(m.knee)).toBe(180);
    expect(Math.round(m.torso)).toBe(0);
  });
});

describe('api', () => {
  it('health', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
  });
  it('filters techniques by style', async () => {
    const r = await request(app).get('/api/techniques?style=greco');
    expect(r.body.techniques.length).toBeGreaterThan(3);
    expect(r.body.techniques.every((t: { styles: string[] }) => t.styles.includes('greco'))).toBe(true);
    expect((await request(app).get('/api/techniques/nope')).status).toBe(404);
  });
  it('scores the coach pose higher than the flawed sample', async () => {
    for (const c of CHECKS) {
      const good = await request(app).post('/api/analyze').send({ check: c.id, points: c.demo });
      const bad = await request(app).post('/api/analyze').send({ check: c.id, points: c.sample });
      expect(good.body.score).toBeGreaterThanOrEqual(85);
      expect(bad.body.score).toBeLessThan(good.body.score);
      expect(bad.body.focus).not.toBeNull();
    }
  });
  it('rejects bad keypoints', async () => {
    const r = await request(app).post('/api/analyze').send({ check: 'stance', points: { head: [0, 0] } });
    expect(r.status).toBe(400);
  });
  it('seeds a demo athlete and saves reviews', async () => {
    const before = await request(app).get('/api/reviews').set(H);
    expect(before.body.reviews.length).toBe(2);
    const s = await request(app).post('/api/reviews').set(H).send({ check: 'sprawl', points: CHECKS[3].sample, notes: 'hips up', markers: [{ t: 2.5, text: 'late sprawl' }], source: 'my-clip.mp4' });
    expect(s.status).toBe(201);
    const after = await request(app).get('/api/reviews').set(H);
    expect(after.body.reviews[0].markers[0].text).toBe('late sprawl');
  });
  it('builds a weekly plan that matches the config', async () => {
    const r = await request(app).post('/api/plan').set(H).send({ style: 'greco', level: 3, daysPerWeek: 5, phase: 'inseason', focus: 'all-round' });
    expect(r.status).toBe(200);
    expect(r.body.totals.trainingDays).toBe(5);
    expect(r.body.week).toHaveLength(7);
  });
  it('logs a session and updates progress', async () => {
    const p0 = (await request(app).get('/api/progress').set(H)).body;
    const r = await request(app).post('/api/sessions').set(H).send({ kind: 'plan', ref: 'mon', title: 'Takedown day', minutes: 60, rpe: 7 });
    expect(r.status).toBe(201);
    expect(r.body.progress.stats.minutes).toBe(p0.stats.minutes + 60);
    expect(r.body.progress.stats.streak).toBeGreaterThanOrEqual(1);
  });
});
