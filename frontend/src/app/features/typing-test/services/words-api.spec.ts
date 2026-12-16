import { TestBed } from '@angular/core/testing';

import { WordsApi } from './words-api';

describe('WordsApi', () => {
  let service: WordsApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WordsApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
