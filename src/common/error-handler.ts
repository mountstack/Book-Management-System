import { NotFoundException, BadRequestException, ConflictException, InternalServerErrorException } from "@nestjs/common";

export class ErrorHandler {
	static BadRequestException(message: string): never {
		throw new BadRequestException({
			statusCode: 400,
			message: message,
			error: 'Bad Request',
		});
	} 

	static NotFoundException(message: string): never {
		throw new NotFoundException({
			statusCode: 404,
			message: message,
			error: 'Not Found',
		});
	}

	static Conflict(message: string): never {
		throw new ConflictException({
			statusCode: 409,
			message,
			error: 'Conflict',
		});
	} 

	static InternalServerError(message: string = 'Internal server error'): never {
		throw new InternalServerErrorException({
			statusCode: 500,
			message,
			error: 'Internal Server Error',
		});
	}
}
