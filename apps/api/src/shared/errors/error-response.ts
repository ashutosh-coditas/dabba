import { ApiProperty } from '@nestjs/swagger';

export class ErrorBody {
  @ApiProperty({ example: 'validation_failed', description: 'Stable code; apps translate it.' })
  code!: string;

  @ApiProperty({ description: 'Developer-facing explanation (English).' })
  message!: string;

  @ApiProperty({ required: false, description: 'Structured extra information.' })
  details?: unknown;

  @ApiProperty({ description: 'Correlates the response with server logs.' })
  requestId!: string;
}

export class ErrorResponse {
  @ApiProperty({ type: ErrorBody })
  error!: ErrorBody;
}
