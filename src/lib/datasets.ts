export interface DatasetConfig {
  allowedRegions: string[];
}

export interface Dataset {
  id: string;
  region: string;
}

export function createDataset(region: string, config: DatasetConfig): Dataset {
  if (!config.allowedRegions.includes(region)) {
    throw new Error(`Region ${region} is not permitted`);
  }
  return { id: 'tmp', region };
}
