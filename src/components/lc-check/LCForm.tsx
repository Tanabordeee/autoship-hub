import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { LCDocument } from '@/types';
import api from '@/lib/axios';
import { useState, useEffect } from 'react';
// Mock Data for Comparison - Moved from LCCheck
interface LCFormProps {
    data: LCDocument;
    onUpdate: (data: LCDocument) => void;
    readOnly?: boolean;
    pi?: string[];
}

const STANDARD_46A_DOCS = [
    { doc_type: 'INVOICE', item_no: 1 },
    { doc_type: 'BILL_OF_LADING', item_no: 2 },
    { doc_type: 'INSURANCE', item_no: 3 },
    { doc_type: 'CERTIFICATE_OF_REGISTRATION', item_no: 4 },
    { doc_type: 'TRANSLATION', item_no: 5 },
    { doc_type: 'INSPECTION_CERTIFICATE', item_no: 6 },
    { doc_type: 'BENEFICIARY_CERTIFICATE', item_no: 7 },
];

export function LCForm({ data, onUpdate, readOnly = false, pi }: LCFormProps) {
    const [piData, setPiData] = useState<any[]>([]);
    useEffect(() => {
        if (!pi || pi.length === 0) return;

        Promise.all(
            pi.map(id => api.get(`/proforma_invoices/id/${id}`))
        )
            .then(responses => {
                const allPiData = responses.map(res => res.data);
                setPiData(allPiData);
            })
            .catch(err => {
                console.error('Error fetching PI data:', err);
            });
    }, [pi]);

    const checkMatch = (value: string | undefined, expected: string[], description = false) => {
        if (!value) return false;

        const v = value.toLowerCase().trim();

        return expected.some(exp => {
            if (!exp) return false;

            const e = exp.toLowerCase().trim();

            // ถ้าเป็น description → บางคำก็พอ
            if (description) {
                return e.includes(v) || v.includes(e);
            }

            // ถ้าไม่ใช่ description → ต้องตรงเป๊ะ
            return v === e;
        });
    };

    // Use partial to allow updating single fields
    const handleChange = (field: keyof LCDocument, value: any) => {
        if (readOnly) return;
        onUpdate({ ...data, [field]: value });
    };

    return (
        <div className="grid gap-4 border p-4 rounded-lg bg-card w-full max-h-[90vh] overflow-y-auto">
            <h3 className="font-semibold text-lg">Extracted Information</h3>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="lc_no">LC No</Label>
                    <Input
                        id="lc_no"
                        value={data.lc_no}
                        onChange={(e) => handleChange('lc_no', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="docmentary_credit_number_20">Credit Number (20)</Label>
                    <Input
                        id="docmentary_credit_number_20"
                        value={data.docmentary_credit_number_20}
                        onChange={(e) => handleChange('docmentary_credit_number_20', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="date_of_issue_31c" className="flex items-center gap-2">
                        <span>Date of Issue (31C)</span>
                    </label>
                    <Input
                        id="date_of_issue_31c"
                        value={data.date_of_issue_31c}
                        onChange={(e) => handleChange('date_of_issue_31c', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date_and_place_of_expiry_31d">Date/Place Expiry (31D)</Label>
                    <Input
                        id="date_and_place_of_expiry_31d"
                        value={data.date_and_place_of_expiry_31d}
                        onChange={(e) => handleChange('date_and_place_of_expiry_31d', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="applicant_50" className="flex items-center gap-2">
                        <span>Applicant (50)</span>
                    </label>
                    <Input
                        id="applicant_50"
                        value={data.applicant_50}
                        onChange={(e) => handleChange('applicant_50', e.target.value)}
                        className={!checkMatch(data.applicant_50, piData.map(p => p.consignee_name)) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.applicant_50, piData.map(p => p.consignee_name)) && (
                        <span className="text-xs text-red-500">From PI Consignee: {piData.map(p => p.consignee_name).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="beneficiary_59" className="flex items-center gap-2">
                        <span>Beneficiary (59)</span>
                    </label>
                    <Input
                        id="beneficiary_59"
                        value={data.beneficiary_59}
                        onChange={(e) => handleChange('beneficiary_59', e.target.value)}
                        className={!checkMatch(data.beneficiary_59, piData.map(p => p.shipper)) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.beneficiary_59, piData.map(p => p.shipper)) && (
                        <span className="text-xs text-red-500">From PI Shipper: {piData.map(p => p.shipper).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="currency_code_32b">Currency (32B)</Label>
                    <Input
                        id="currency_code_32b"
                        value={data.currency_code_32b}
                        onChange={(e) => handleChange('currency_code_32b', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="latest_date_of_shipment_44c">Latest Date of Shipment (44C)</Label>
                    <Input
                        id="latest_date_of_shipment_44c"
                        value={data.latest_date_of_shipment_44c}
                        onChange={(e) => handleChange('latest_date_of_shipment_44c', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="port_of_loading_of_departure_44e" className="flex items-center gap-2">
                        <span>Port of Loading (44E)</span>
                    </label>
                    <Input
                        id="port_of_loading_of_departure_44e"
                        value={data.port_of_loading_of_departure_44e}
                        onChange={(e) => handleChange('port_of_loading_of_departure_44e', e.target.value)}
                        className={!checkMatch(data.port_of_loading_of_departure_44e, piData.map(p => p.port_of_loading)) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.port_of_loading_of_departure_44e, piData.map(p => p.port_of_loading)) && (
                        <span className="text-xs text-red-500">From PI: {piData.map(p => p.port_of_loading).join(', ')}</span>
                    )}
                </div>
                <div className="space-y-2">
                    <label htmlFor="port_of_discharge_44f" className="flex items-center gap-2">
                        <span>Port of Discharge (44F)</span>
                    </label>
                    <Input
                        id="port_of_discharge_44f"
                        value={data.port_of_discharge_44f}
                        onChange={(e) => handleChange('port_of_discharge_44f', e.target.value)}
                        className={!checkMatch(data.port_of_discharge_44f, piData.map(p => p.port_of_discharge)) ? "border-red-500 bg-red-50" : "border-green-500 bg-green-50"}
                        disabled={readOnly}
                    />
                    {!checkMatch(data.port_of_discharge_44f, piData.map(p => p.port_of_discharge)) && (
                        <span className="text-xs text-red-500">From PI: {piData.map(p => p.port_of_discharge).join(', ')}</span>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="sender_reference_20">Sender Reference (20)</Label>
                    <Input
                        id="sender_reference_20"
                        value={data.sender_reference_20 || ''}
                        onChange={(e) => handleChange('sender_reference_20', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="receiver_reference_21">Receiver Reference (21)</Label>
                    <Input
                        id="receiver_reference_21"
                        value={data.receiver_reference_21 || ''}
                        onChange={(e) => handleChange('receiver_reference_21', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="issuing_bank_reference_23">Issuing Bank Ref (23)</Label>
                    <Input
                        id="issuing_bank_reference_23"
                        value={data.issuing_bank_reference_23 || ''}
                        onChange={(e) => handleChange('issuing_bank_reference_23', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="issuing_bank_52a">Issuing Bank (52A)</Label>
                    <Input
                        id="issuing_bank_52a"
                        value={data.issuing_bank_52a || ''}
                        onChange={(e) => handleChange('issuing_bank_52a', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="number_of_amendment_26e">Amenment No (26E)</Label>
                    <Input
                        id="number_of_amendment_26e"
                        value={data.number_of_amendment_26e || ''}
                        onChange={(e) => handleChange('number_of_amendment_26e', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="date_of_amendment_30">Date of Amendment (30)</Label>
                    <Input
                        id="date_of_amendment_30"
                        value={data.date_of_amendment_30 || ''}
                        onChange={(e) => handleChange('date_of_amendment_30', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="purpose_of_message_22a">Purpose (22A)</Label>
                    <Input
                        id="purpose_of_message_22a"
                        value={data.purpose_of_message_22a || ''}
                        onChange={(e) => handleChange('purpose_of_message_22a', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="applicant_bank_51d">Applicant Bank (51D)</Label>
                    <Input
                        id="applicant_bank_51d"
                        value={data.applicant_bank_51d || ''}
                        onChange={(e) => handleChange('applicant_bank_51d', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="drafts_at_42c">Drafts at (42C)</Label>
                    <Input
                        id="drafts_at_42c"
                        value={data.drafts_at_42c || ''}
                        onChange={(e) => handleChange('drafts_at_42c', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="drawee_42a">Drawee (42A)</Label>
                    <Input
                        id="drawee_42a"
                        value={data.drawee_42a || ''}
                        onChange={(e) => handleChange('drawee_42a', e.target.value)}
                        disabled={readOnly}
                    />
                </div>
                {/* Missing fields as TextAreas */}
                <div className="space-y-2">
                    <Label htmlFor="sequence_of_total_27">Sequence of Total (27)</Label>
                    <Textarea
                        id="sequence_of_total_27"
                        value={data.sequence_of_total_27 || ''}
                        onChange={(e) => handleChange('sequence_of_total_27', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="form_of_documentary_credit_40a">Form of Documentary Credit (40A)</Label>
                    <Textarea
                        id="form_of_documentary_credit_40a"
                        value={data.form_of_documentary_credit_40a || ''}
                        onChange={(e) => handleChange('form_of_documentary_credit_40a', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="applicable_rules_40e">Applicable Rules (40E)</Label>
                    <Textarea
                        id="applicable_rules_40e"
                        value={data.applicable_rules_40e || ''}
                        onChange={(e) => handleChange('applicable_rules_40e', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="available_with_41d">Available With (41D)</Label>
                    <Textarea
                        id="available_with_41d"
                        value={data.available_with_41d || ''}
                        onChange={(e) => handleChange('available_with_41d', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="partial_shipments_43p">Partial Shipments (43P)</Label>
                    <Textarea
                        id="partial_shipments_43p"
                        value={data.partial_shipments_43p || ''}
                        onChange={(e) => handleChange('partial_shipments_43p', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="transhipment_43t">Transhipment (43T)</Label>
                    <Textarea
                        id="transhipment_43t"
                        value={data.transhipment_43t || ''}
                        onChange={(e) => handleChange('transhipment_43t', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="charges_71d">Charges (71D)</Label>
                    <Textarea
                        id="charges_71d"
                        value={data.charges_71d || ''}
                        onChange={(e) => handleChange('charges_71d', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="period_for_presentation_in_days_48">Period for Presentation (48)</Label>
                    <Textarea
                        id="period_for_presentation_in_days_48"
                        value={data.period_for_presentation_in_days_48 || ''}
                        onChange={(e) => handleChange('period_for_presentation_in_days_48', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <Label htmlFor="confirmation_instructions_49">Confirmation Instructions (49)</Label>
                    <Textarea
                        id="confirmation_instructions_49"
                        value={data.confirmation_instructions_49 || ''}
                        onChange={(e) => handleChange('confirmation_instructions_49', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <Label htmlFor="instructions_to_the_paying_accepting_negotiating_bank_78">Instructions to Bank (78)</Label>
                    <Textarea
                        id="instructions_to_the_paying_accepting_negotiating_bank_78"
                        value={data.instructions_to_the_paying_accepting_negotiating_bank_78 || ''}
                        onChange={(e) => handleChange('instructions_to_the_paying_accepting_negotiating_bank_78', e.target.value)}
                        className="resize-none"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-2 col-span-2">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="additional_conditions_47a">Additional Conditions (47A)</Label>
                    </div>
                    <Textarea
                        id="additional_conditions_47a"
                        value={data.additional_conditions_47a || ''}
                        onChange={(e) => handleChange('additional_conditions_47a', e.target.value)}
                        className="resize-none h-32"
                        disabled={readOnly}
                    />
                </div>
                <div className="space-y-4 col-span-2">
                    <div className="flex items-center justify-between">
                        <Label>Description of Goods (45A)</Label>
                        {!readOnly && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    const currentItems = data.description_of_good_45a_45b?.items || [];
                                    const newItem = {
                                        item_no: currentItems.length + 1,
                                        description: '',
                                    };
                                    onUpdate({
                                        ...data,
                                        description_of_good_45a_45b: {
                                            ...data.description_of_good_45a_45b,
                                            items: [...currentItems, newItem]
                                        }
                                    });
                                }}
                            >
                                <Plus className="w-4 h-4 mr-1" />
                                Add Item
                            </Button>
                        )}
                    </div>
                    <div className="space-y-4">
                        {(Array.isArray(data.description_of_good_45a_45b)
                            ? data.description_of_good_45a_45b
                            : data.description_of_good_45a_45b?.items
                        )?.map((item, index) => (
                            <div key={index} className="space-y-2 p-4 border rounded-md relative group">
                                <div className="flex items-center justify-between">
                                    <span className="font-medium text-base">Item {item.item_no}</span>
                                    {!readOnly && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:text-destructive/90"
                                            onClick={() => {
                                                const currentItems = data.description_of_good_45a_45b?.items || [];
                                                const newItems = currentItems
                                                    .filter((_, i) => i !== index)
                                                    .map((item, i) => ({ ...item, item_no: i + 1 }));

                                                onUpdate({
                                                    ...data,
                                                    description_of_good_45a_45b: {
                                                        ...data.description_of_good_45a_45b,
                                                        items: newItems
                                                    }
                                                });
                                            }}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    )}
                                </div>
                                <Textarea
                                    value={item.description || ''}
                                    onChange={(e) => {
                                        if (readOnly) return;
                                        const newItems = [...(data.description_of_good_45a_45b?.items || [])];
                                        newItems[index] = { ...newItems[index], description: e.target.value };
                                        onUpdate({
                                            ...data,
                                            description_of_good_45a_45b: { ...data.description_of_good_45a_45b, items: newItems }
                                        });
                                    }}
                                    className={`resize-none h-32 font-mono text-sm`}
                                    disabled={readOnly}
                                />
                            </div>
                        ))}
                    </div>
                </div>
                <div className="space-y-4 col-span-2">
                    <Label>Documents Required (46A)</Label>
                    <div className="space-y-4">
                        {STANDARD_46A_DOCS.map((std, index) => {
                            const item = data.document_require_46a?.items?.find(i => i.item_no === std.item_no) || { ...std, conditions: '', annexures: [] };

                            return (
                                <div key={index} className="space-y-4 p-4 border rounded-md">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium text-base">
                                            {item.doc_type.replace(/_/g, ' ')}
                                        </span>
                                        {item.item_no && (
                                            <span className="text-xs px-2 py-1 bg-muted rounded">
                                                Item {item.item_no}
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Textarea
                                            id={`conditions-${index}`}
                                            value={item.conditions || ''}
                                            onChange={(e) => {
                                                if (readOnly) return;
                                                const currentItems = data.document_require_46a?.items || [];
                                                const existingIdx = currentItems.findIndex(i => i.item_no === std.item_no);

                                                let newItems;
                                                if (existingIdx > -1) {
                                                    newItems = currentItems.map((i, idx) =>
                                                        idx === existingIdx ? { ...i, conditions: e.target.value } : i
                                                    );
                                                } else {
                                                    newItems = [...currentItems, { ...item, conditions: e.target.value }];
                                                }

                                                onUpdate({
                                                    ...data,
                                                    document_require_46a: { ...data.document_require_46a, items: newItems }
                                                });
                                            }}
                                            className="resize-none h-32"
                                            disabled={readOnly}
                                        />
                                        {item.annexures && item.annexures.length > 0 && (
                                            <div className="space-y-3 mt-2">
                                                <span className="font-medium text-lg">Annexures</span>

                                                {item.annexures.map((annexure, aIdx) => (
                                                    <div key={aIdx}>
                                                        <div className="text-xs text-muted-foreground mb-1">
                                                            Annexure {annexure.code ?? aIdx + 1}
                                                        </div>

                                                        <Textarea
                                                            value={annexure.text || ''}
                                                            onChange={(e) => {
                                                                if (readOnly) return;
                                                                const currentItems = data.document_require_46a?.items || [];
                                                                const existingIdx = currentItems.findIndex(i => i.item_no === std.item_no);

                                                                let newItems;
                                                                if (existingIdx > -1) {
                                                                    newItems = currentItems.map((i, idx) =>
                                                                        idx === existingIdx
                                                                            ? {
                                                                                ...i,
                                                                                annexures: i.annexures?.map((a, ai) =>
                                                                                    ai === aIdx ? { ...a, text: e.target.value } : a
                                                                                ),
                                                                            }
                                                                            : i
                                                                    );
                                                                } else {
                                                                    // This case should ideally not happen if we don't allow adding annexures manually here,
                                                                    // but handle it just in case for completeness.
                                                                    newItems = [...currentItems, {
                                                                        ...item,
                                                                        annexures: item.annexures?.map((a, ai) =>
                                                                            ai === aIdx ? { ...a, text: e.target.value } : a
                                                                        )
                                                                    }];
                                                                }

                                                                onUpdate({
                                                                    ...data,
                                                                    document_require_46a: {
                                                                        ...data.document_require_46a,
                                                                        items: newItems
                                                                    },
                                                                });
                                                            }}
                                                            className="resize-none h-28"
                                                            disabled={readOnly}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}