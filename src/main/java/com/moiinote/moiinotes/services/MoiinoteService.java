package com.moiinote.moiinotes.services;

import com.moiinote.moiinotes.repository.UsersRepository;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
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
        Moinote moinote = new Moinote(request.name(), request.village(), request.amount(), request.description(), request.gold());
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

    @Transactional
    public ByteArrayInputStream download() throws IOException {
        List<Moinote> moinotes = moiNoteRepository.fetchList();
        List<MoinoteResponseDTO> dtos = moinotes.stream().map(this::mapToResponse).toList();

        String[] headers = { "Name", "Village", "Amount", "Gold", "Description", "Created On", "Created By",
                "Updated On", "Updated By" };

        try (SXSSFWorkbook workbook = new SXSSFWorkbook(500);
                ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Moi_Note");

            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            CellStyle headerCellStyle = workbook.createCellStyle();
            headerCellStyle.setFont(headerFont);

            Row headerRow = sheet.createRow(0);
            for (int col = 0; col < headers.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(headers[col]);
                cell.setCellStyle(headerCellStyle);
            }

            int rowIdx = 1;

            for (MoinoteResponseDTO dto : dtos) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(dto.name());
                row.createCell(1).setCellValue(dto.village());
                row.createCell(2).setCellValue(dto.amount().doubleValue());
                row.createCell(3).setCellValue(dto.gold());
                row.createCell(4).setCellValue(dto.description());
                row.createCell(5).setCellValue(dto.createdOn());
                row.createCell(6).setCellValue(dto.createdBy());
                row.createCell(7).setCellValue(dto.updatedOn());
                row.createCell(8).setCellValue(dto.updatedBy());
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());

        }
    }

    private MoinoteResponseDTO mapToResponse(Moinote moinote) {
        return new MoinoteResponseDTO(moinote.getId(), moinote.getName(), moinote.getDescription(), moinote.getAmount(),
                moinote.getVillage(), moinote.getGold(), moinote.getCreatedOn(), moinote.getUpdatedOn(),
                moinote.getCreatedBy(),
                moinote.getUpdatedBy());
    }

}
