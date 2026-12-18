import { check } from 'k6';
import execution from 'k6/execution';
import http from 'k6/http';

const url = __ENV.SEAT_LOAD_URL;
const cookies = JSON.parse(__ENV.SEAT_LOAD_COOKIES || '[]');
const rounds = Number(__ENV.SEAT_LOAD_ROUNDS);
const expectedSeats = Number(__ENV.SEAT_LOAD_EXPECTED_SEATS);
const summary = __ENV.SEAT_LOAD_SUMMARY;

if (!/^http:\/\/127\.0\.0\.1:\d+\/api\/v1\/showtimes\/[\da-f-]{36}\/seats$/i.test(url)
    || !cookies.length
    || new Set(cookies).size !== cookies.length
    || !cookies.every(cookie => /^JSESSIONID=[^;\s]+$/.test(cookie))
    || !Number.isSafeInteger(rounds) || rounds < 1
    || !Number.isSafeInteger(expectedSeats) || expectedSeats < 1 || !summary) {
    throw new Error('Run this scenario via npm run test:load:seats with the isolated G11 fixture.');
}

export const options = {
    scenarios: {
        availability: {
            executor: 'per-vu-iterations',
            vus: cookies.length,
            iterations: rounds,
            maxDuration: '90s',
        },
    },
    thresholds: {
        http_req_duration: ['p(95)<=2000'],
        http_req_failed: ['rate==0'],
        http_reqs: [`count==${cookies.length * rounds}`],
        checks: ['rate==1'],
    },
    summaryTrendStats: ['p(50)', 'p(95)', 'p(99)', 'max'],
};

export default function () {
    const response = http.get(url, {
        headers: { Cookie: cookies[execution.vu.idInTest - 1] },
        redirects: 0,
        timeout: '8s',
    });
    check(response, {
        'seat map returned with a Customer and the expected seat count': result => {
            if (result.status !== 200) return false;
            try {
                const map = result.json();
                return Boolean(map?.customerId) && Array.isArray(map.seats) && map.seats.length === expectedSeats;
            } catch {
                return false;
            }
        },
    });
}

export function handleSummary(data) {
    const times = data.metrics.http_req_duration?.values;
    const availability = {
        samples: data.metrics.http_reqs?.values.count ?? 0,
        p50Ms: times?.['p(50)'],
        p95Ms: times?.['p(95)'],
        p99Ms: times?.['p(99)'],
        maxMs: times?.max,
        failedRequests: data.metrics.http_req_failed?.values.passes,
        failedChecks: data.metrics.checks?.values.fails,
    };
    const text = JSON.stringify(availability, null, 2) + '\n';
    return { [summary]: text, stdout: text };
}
