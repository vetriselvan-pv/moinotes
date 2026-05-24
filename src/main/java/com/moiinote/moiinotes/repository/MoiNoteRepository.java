package com.moiinote.moiinotes.repository;

import org.springframework.stereotype.Repository;

import com.moiinote.moiinotes.model.Moinote;
import org.springframework.data.jpa.repository.JpaRepository;

@Repository
public interface MoiNoteRepository extends JpaRepository<Moinote , Long> {

}
