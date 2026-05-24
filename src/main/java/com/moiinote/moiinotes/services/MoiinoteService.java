package com.moiinote.moiinotes.services;

import com.moiinote.moiinotes.repository.UsersRepository;
import java.util.List; 
import org.springframework.data.rest.webmvc.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.moiinote.moiinotes.dto.request.MoinoteRequestDTO;
import com.moiinote.moiinotes.dto.response.MoinoteResponseDTO;
import com.moiinote.moiinotes.model.Moinote;
import com.moiinote.moiinotes.repository.MoiNoteRepository;

@Service
public class MoiinoteService {
 
    private final MoiNoteRepository moiNoteRepository;

    public MoiinoteService(MoiNoteRepository moiNoteRepository, UsersRepository usersRepository) {
        this.moiNoteRepository = moiNoteRepository; 
    }

    @Transactional
    public MoinoteResponseDTO create(MoinoteRequestDTO request) {
        Moinote moinote = new Moinote(request.name(), request.village(), request.amount(), request.description());
        Moinote saved = moiNoteRepository.save(moinote);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MoinoteResponseDTO> getAll() {
        return moiNoteRepository.findAll().stream().map(response -> this.mapToResponse(response)).toList();
    }

    @Transactional(readOnly = true)
    public MoinoteResponseDTO getById(Long id) {
        Moinote moinote = moiNoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Moiinote not found with id: " + id));
        return mapToResponse(moinote);
    }

    @Transactional
    public MoinoteResponseDTO update(Long id, MoinoteRequestDTO request) {
        Moinote moinote = moiNoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Moiinote not found with id: " + id));
        moinote.setAmount(request.amount());
        moinote.setDescription(request.description());
        moinote.setGold(request.gold());
        return mapToResponse(moiNoteRepository.save(moinote));
    }

    @Transactional
    public void delete(Long id) {
        Moinote moinote = moiNoteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("moinote not found with id: " + id));
        moiNoteRepository.delete(moinote);
    }

    private MoinoteResponseDTO mapToResponse(Moinote moinote) {
        return new MoinoteResponseDTO(moinote.getId(), moinote.getName(), moinote.getDescription(), moinote.getAmount(),
                moinote.getVillage(), moinote.getGold(), moinote.getCreatedOn(), moinote.getUpdatedOn(),
                moinote.getCreatedBy(),
                moinote.getUpdatedBy());
    }

}
