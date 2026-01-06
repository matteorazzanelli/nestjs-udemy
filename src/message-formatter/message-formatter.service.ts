import { Injectable } from '@nestjs/common';

// @Injectable()
// doesn't need to be here, since it is not depending on anything
// but it is a good practice 
export class MessageFormatterService {
  format(message: string): string {
    // add timestamp to message
    return `[${new Date().toISOString()}]: ${message}`;
  }
}
