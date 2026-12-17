export type TestDuration = 30 | 60 | 120;

export type TestStatus = 'idle' | 'running' | 'finished';

export const WORD_COUNT_BY_DURATION: Record<TestDuration, number> = {
    30: 150,
    60: 300,
    120: 600
}