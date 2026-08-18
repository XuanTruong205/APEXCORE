import { Body, Controller, Headers, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreatePaymentIntentDto, PaymentWebhookDto } from './dto/payment.dto';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('create-intent')
  @ApiOperation({ summary: 'Create a payment intent for an order owned by the caller' })
  createPaymentIntent(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePaymentIntentDto,
  ) {
    return this.paymentsService.createPaymentUrl(userId, dto.orderId, dto.method);
  }

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Receive a signed, idempotent payment gateway event' })
  handleWebhook(
    @Body() dto: PaymentWebhookDto,
    @Headers('x-payment-signature') signature: string,
  ) {
    return this.paymentsService.processWebhook({ ...dto, signature });
  }
}
