import type { AtaCollection } from '../types/ata.types';
import type { ConvertResult, FormatName, ConvertOptions } from '../types/converter.types';
import type { BaseConverter } from './base-converter';

type ConverterFactory = (options?: ConvertOptions) => BaseConverter<any>;

const converterFactories = new Map<FormatName, ConverterFactory>();

export function registerConverter(name: FormatName, factory: ConverterFactory): void {
  converterFactories.set(name, factory);
}

export function getConverter(name: FormatName, options?: ConvertOptions): BaseConverter<any> {
  const factory = converterFactories.get(name);
  if (!factory) {
    throw new Error(`No converter registered for format: ${name}`);
  }
  return factory(options);
}

/**
 * Convert between any two registered formats via the ATA hub.
 * Source -> ATA -> Target
 */
export function convert<TIn = unknown, TOut = unknown>(
  from: FormatName,
  to: FormatName,
  input: TIn,
  options?: ConvertOptions,
): ConvertResult<TOut> {
  const warnings: string[] = [];

  // If source is already ATA, use input directly
  let ataData: AtaCollection;
  if (from === 'ata') {
    ataData = input as unknown as AtaCollection;
  } else {
    // Source -> ATA
    const sourceConverter = getConverter(from, options);
    const ataResult: ConvertResult<AtaCollection> = sourceConverter.toAta(input);
    if (!ataResult.success || !ataResult.data) {
      return {
        success: false,
        error: ataResult.error ?? `Failed to convert from ${from} to ATA`,
        warnings: ataResult.warnings,
      };
    }
    if (ataResult.warnings) warnings.push(...ataResult.warnings);
    ataData = ataResult.data;
  }

  // If target is ATA, we're done
  if (to === 'ata') {
    return {
      success: true,
      data: ataData as unknown as TOut,
      warnings: warnings.length ? warnings : undefined,
    };
  }

  // ATA -> Target
  const targetConverter = getConverter(to, options);
  const targetResult = targetConverter.fromAta(ataData);
  if (targetResult.warnings) warnings.push(...targetResult.warnings);

  return {
    ...targetResult,
    warnings: warnings.length ? warnings : undefined,
  } as ConvertResult<TOut>;
}

export function getRegisteredFormats(): FormatName[] {
  return [...converterFactories.keys()];
}
