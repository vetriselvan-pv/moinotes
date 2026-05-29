package com.moiinote.moiinotes.repository;

import org.springframework.stereotype.Repository;

import com.moiinote.moiinotes.model.Moinote;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

@Repository
public interface MoiNoteRepository extends JpaRepository<Moinote , Long> {


    @Query(value =  "select * from moinote", nativeQuery = true)
    List<Moinote> fetchList();

}
