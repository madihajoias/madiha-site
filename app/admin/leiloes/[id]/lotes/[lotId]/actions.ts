'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { createClient } from '@/lib/supabase/server';

function nullableString(
  value: FormDataEntryValue | null
) {
  const text = String(value ?? '').trim();

  return text === '' ? null : text;
}

function nullableNumber(
  value: FormDataEntryValue | null
) {
  const text = String(value ?? '').trim();

  if (text === '') {
    return null;
  }

  const normalized = text
    .replace(/\./g, '')
    .replace(',', '.');

  const number = Number(normalized);

  return Number.isFinite(number)
    ? number
    : null;
}

function nullableInteger(
  value: FormDataEntryValue | null
) {
  const number = nullableNumber(value);

  if (number === null) {
    return null;
  }

  return Math.trunc(number);
}

export async function salvarLote(
  formData: FormData
) {
  const auctionId = String(
    formData.get('auction_id') ?? ''
  );

  const lotId = String(
    formData.get('lot_id') ?? ''
  );

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, active')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile?.active) {
    redirect('/admin/login');
  }

  /*
   * CONTROLE ADMINISTRATIVO
   */

  const operationType = nullableString(
    formData.get('operation_type')
  );

  let productStatus =
    nullableString(
      formData.get('product_status')
    ) ?? 'registered';

  const lotNotes = nullableString(
    formData.get('lot_notes')
  );

  /*
   * VENDA
   */

  const saleValue = nullableNumber(
    formData.get('sale_value')
  );

  const saleDate = nullableString(
    formData.get('sale_date')
  );

  const customerName = nullableString(
    formData.get('customer_name')
  );

  const paymentMethod = nullableString(
    formData.get('payment_method')
  );

  const installments = nullableInteger(
    formData.get('installments')
  );

  const saleStatus =
    nullableString(
      formData.get('sale_status')
    ) ?? 'pending';

  const paymentStatus =
    nullableString(
      formData.get('payment_status')
    ) ?? 'pending';

  const deliveryStatus =
    nullableString(
      formData.get('delivery_status')
    ) ?? 'pending';

  const saleNotes = nullableString(
    formData.get('sale_notes')
  );

  /*
   * DEFINE SE EXISTE REALMENTE
   * ALGUMA INFORMAÇÃO DE VENDA.
   *
   * Os valores padrão:
   *
   * sale_status = pending
   * payment_status = pending
   * delivery_status = pending
   *
   * NÃO são suficientes para criar
   * uma venda no banco.
   */

  const hasSaleData =
    saleValue !== null ||
    saleDate !== null ||
    customerName !== null ||
    paymentMethod !== null ||
    installments !== null ||
    saleNotes !== null ||
    saleStatus !== 'pending' ||
    paymentStatus !== 'pending' ||
    deliveryStatus !== 'pending';

  /*
   * REGRA AUTOMÁTICA:
   * venda concluída = produto vendido
   */

  if (
    hasSaleData &&
    saleStatus === 'sold'
  ) {
    productStatus = 'sold';
  }

  /*
   * ATUALIZA LOTE
   */

  const { error: lotError } =
    await supabase
      .from('lots')
      .update({
        operation_type: operationType,
        product_status: productStatus,
        notes: lotNotes,
      })
      .eq('id', lotId)
      .eq('auction_id', auctionId);

  if (lotError) {
    throw new Error(
      `Erro ao atualizar lote: ${lotError.message}`
    );
  }

  /*
   * CUSTOS
   */

  const costPayload = {
    lot_id: lotId,

    purchase_cost: nullableNumber(
      formData.get('purchase_cost')
    ),

    auctioneer_commission: nullableNumber(
      formData.get('auctioneer_commission')
    ),

    payment_fee: nullableNumber(
      formData.get('payment_fee')
    ),

    shipping_cost: nullableNumber(
      formData.get('shipping_cost')
    ),

    packaging_cost: nullableNumber(
      formData.get('packaging_cost')
    ),

    partner_cost: nullableNumber(
      formData.get('partner_cost')
    ),

    other_costs: nullableNumber(
      formData.get('other_costs')
    ),
  };

  const { data: existingCost } =
    await supabase
      .from('lot_costs')
      .select('id')
      .eq('lot_id', lotId)
      .limit(1)
      .maybeSingle();

  if (existingCost) {
    const { error } = await supabase
      .from('lot_costs')
      .update(costPayload)
      .eq('id', existingCost.id);

    if (error) {
      throw new Error(
        `Erro ao atualizar custos: ${error.message}`
      );
    }
  } else {
    const { error } = await supabase
      .from('lot_costs')
      .insert(costPayload);

    if (error) {
      throw new Error(
        `Erro ao cadastrar custos: ${error.message}`
      );
    }
  }

  /*
   * VENDA
   *
   * Primeiro verifica se já existe
   * uma venda para este lote.
   */

  const { data: existingSale } =
    await supabase
      .from('sales')
      .select('id')
      .eq('lot_id', lotId)
      .maybeSingle();

  /*
   * Se a venda já existe, atualizamos.
   *
   * Se NÃO existe, só criamos quando
   * houver alguma informação comercial
   * de verdade.
   */

  if (existingSale) {
    const salePayload = {
      lot_id: lotId,
      sale_value: saleValue,
      sale_date: saleDate,
      customer_name: customerName,
      payment_method: paymentMethod,
      installments,
      sale_status: saleStatus,
      payment_status: paymentStatus,
      delivery_status: deliveryStatus,
      notes: saleNotes,
    };

    const { error } = await supabase
      .from('sales')
      .update(salePayload)
      .eq('id', existingSale.id);

    if (error) {
      throw new Error(
        `Erro ao atualizar venda: ${error.message}`
      );
    }
  } else if (hasSaleData) {
    const salePayload = {
      lot_id: lotId,
      sale_value: saleValue,
      sale_date: saleDate,
      customer_name: customerName,
      payment_method: paymentMethod,
      installments,
      sale_status: saleStatus,
      payment_status: paymentStatus,
      delivery_status: deliveryStatus,
      notes: saleNotes,
    };

    const { error } = await supabase
      .from('sales')
      .insert(salePayload);

    if (error) {
      throw new Error(
        `Erro ao cadastrar venda: ${error.message}`
      );
    }
  }

  /*
   * PARCERIA
   */

  const partnerName = nullableString(
    formData.get('partner_name')
  );

  const partnerPercentage =
    nullableNumber(
      formData.get('partner_percentage')
    );

  const fixedPartnerValue =
    nullableNumber(
      formData.get('fixed_partner_value')
    );

  const partnerNotes =
    nullableString(
      formData.get('partner_notes')
    );

  const partnershipPayload = {
    lot_id: lotId,
    partner_name: partnerName,
    partner_percentage: partnerPercentage,
    fixed_partner_value: fixedPartnerValue,
    notes: partnerNotes,
  };

  const { data: existingPartnership } =
    await supabase
      .from('lot_partnerships')
      .select('id')
      .eq('lot_id', lotId)
      .limit(1)
      .maybeSingle();

  if (existingPartnership) {
    const { error } = await supabase
      .from('lot_partnerships')
      .update(partnershipPayload)
      .eq('id', existingPartnership.id);

    if (error) {
      throw new Error(
        `Erro ao atualizar parceria: ${error.message}`
      );
    }
  } else if (
    partnerName ||
    partnerPercentage !== null ||
    fixedPartnerValue !== null ||
    partnerNotes
  ) {
    const { error } = await supabase
      .from('lot_partnerships')
      .insert(partnershipPayload);

    if (error) {
      throw new Error(
        `Erro ao cadastrar parceria: ${error.message}`
      );
    }
  }

  /*
   * REVALIDAÇÃO
   */

  revalidatePath('/admin');

  revalidatePath('/admin/leiloes');

  revalidatePath(
    `/admin/leiloes/${auctionId}/lotes`
  );

  revalidatePath(
    `/admin/leiloes/${auctionId}/lotes/${lotId}`
  );

  redirect(
    `/admin/leiloes/${auctionId}/lotes/${lotId}?saved=1`
  );
}