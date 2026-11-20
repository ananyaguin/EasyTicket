package com.easyticket.service;

import java.util.List;

import com.easyticket.dto.CreateSearchRequest;
import com.easyticket.dto.SearchResponse;

public interface JourneySearchService {

    SearchResponse create(Long seekerId, CreateSearchRequest request);

    List<SearchResponse> list(Long seekerId);

    SearchResponse get(Long seekerId, Long searchId);

    SearchResponse cancel(Long seekerId, Long searchId);

    void expirePastSearches();
}
