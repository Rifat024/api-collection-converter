import type { AtaCollection } from '../types/ata.types';
import type { ConvertResult, ConvertOptions } from '../types/converter.types';
import type { Logger } from '../logger';
import { noopLogger } from '../logger';

/**
 * Abstract base class for all format converters.
 * Each converter must implement toAta() and fromAta().
 */
export abstract class BaseConverter<TFormat = unknown> {
  protected logger: Logger;

  constructor(options?: ConvertOptions) {
    this.logger = options?.logger ?? noopLogger;
  }

  abstract toAta(input: TFormat, ...extra: unknown[]): ConvertResult<AtaCollection>;
  abstract fromAta(collection: AtaCollection): ConvertResult<TFormat>;
}
