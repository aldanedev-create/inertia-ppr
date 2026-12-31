export class PprError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PprError';
  }
}

export class PprConfigError extends PprError {
  constructor(message: string) {
    super(message);
    this.name = 'PprConfigError';
  }
}

export class PprEligibilityError extends PprError {
  constructor(message: string) {
    super(message);
    this.name = 'PprEligibilityError';
  }
}

export class PprCacheError extends PprError {
  constructor(message: string) {
    super(message);
    this.name = 'PprCacheError';
  }
}

export class PprVariationError extends PprError {
  constructor(message: string) {
    super(message);
    this.name = 'PprVariationError';
  }
}
