import { SetMetadata } from '@nestjs/common';

export const ProOnly = () => SetMetadata('proOnly', true);
