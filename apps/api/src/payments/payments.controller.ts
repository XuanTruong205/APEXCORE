import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Public } from '../common/decorators/roles.decorator';
import { PaymentMethod } from '@apexcore/types';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('create-intent')
  @ApiOperation({ summary: 'Create payment session/intent URL for digital gateways' })
  async createPaymentIntent(
    @Body() body: { orderId: string; method: PaymentMethod },
  ) {
    return this.paymentsService.createPaymentUrl(body.orderId, body.method);
  }

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Webhook endpoint for payment gateway callbacks' })
  async handleWebhook(
    @Body()
    payload: {
      transactionId: string;
      orderId: string;
      status: 'SUCCESS' | 'FAILED';
      signature: string;
    },
  ) {
    return this.paymentsService.processWebhook(payload);
  }
}
