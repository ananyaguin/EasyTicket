package com.easyticket.service;

import java.util.List;

import com.easyticket.dto.CreateIntentionRequest;
import com.easyticket.dto.IntentionResponse;

public interface CancellationIntentionService {

    IntentionResponse create(Long contributorId, CreateIntentionRequest request);

    List<IntentionResponse> list(Long contributorId);

    IntentionResponse get(Long contributorId, Long intentionId);

    IntentionResponse withdraw(Long contributorId, Long intentionId);

    void expirePastIntentions();
}
