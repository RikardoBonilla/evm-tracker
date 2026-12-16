import { applyDecorators } from '@nestjs/common';
import {
  ApiBadGatewayResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiNotFoundResponse,
  ApiParam,
  ApiServiceUnavailableResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from './error-response.dto';

const OBJECT_ID_EXAMPLE = '6b1f0c2e9a1d4e5f6a7b8c9d';

/** Path parameters and error responses shared by several endpoints, documented once. */

/** Ids are MongoDB ObjectIds: 24 hexadecimal characters. */
export const ApiObjectIdParam = (name: string, description: string) =>
  ApiParam({ name, description, type: String, example: OBJECT_ID_EXAMPLE });

export const ApiProjectIdParam = (name = 'projectId') =>
  ApiObjectIdParam(name, 'Project id (MongoDB ObjectId)');

export const ApiActivityIdParam = () =>
  ApiObjectIdParam('activityId', 'Activity id (MongoDB ObjectId)');

export const ApiInvalidId = () =>
  ApiBadRequestResponse({
    description: 'An id in the path is not a valid MongoDB ObjectId.',
    type: ErrorResponseDto,
  });

export const ApiInvalidBody = () =>
  ApiBadRequestResponse({
    description:
      'Invalid id in the path, invalid body, or a field that is not allowed. ' +
      'The message lists every problem.',
    type: ErrorResponseDto,
  });

export const ApiNotFound = (description: string) =>
  ApiNotFoundResponse({ description, type: ErrorResponseDto });

export const ApiNotDeleted = (description: string) =>
  ApiConflictResponse({ description, type: ErrorResponseDto });

export const ApiEvmServiceErrors = () =>
  applyDecorators(
    ApiServiceUnavailableResponse({
      description:
        'evm-service is down or did not answer within EVM_SERVICE_TIMEOUT_MS. ' +
        'Nothing was changed; try again later.',
      type: ErrorResponseDto,
    }),
    ApiBadGatewayResponse({
      description: 'evm-service answered, but with an error status or an invalid response.',
      type: ErrorResponseDto,
    }),
  );
